<?php

namespace App\Http\Controllers\Doctor;

use App\DTOs\Doctor\DoctorSlotDTO;
use App\DTOs\Doctor\DoctorSlotFilterDTO;
use App\DTOs\Doctor\GenerateDoctorSlotsDTO;
use App\Enums\DoctorSlotStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\GenerateDoctorSlotsRequest;
use App\Http\Requests\Doctor\StoreDoctorSlotRequest;
use App\Http\Requests\Doctor\UpdateDoctorSlotRequest;
use App\Http\Resources\Doctor\DoctorLeaveResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Doctor\DoctorScheduleResource;
use App\Http\Resources\Doctor\DoctorSlotResource;
use App\Models\DoctorSlot;
use App\Services\Doctor\DoctorLeaveService;
use App\Services\Doctor\DoctorScheduleService;
use App\Services\Doctor\DoctorService;
use App\Services\Doctor\DoctorSlotService;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DoctorSlotController extends Controller
{
    public function __construct(
        private readonly DoctorSlotService $slots,
        private readonly DoctorService $doctors,
        private readonly DoctorScheduleService $schedules,
        private readonly DoctorLeaveService $leaves,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', DoctorSlot::class);

        $doctorId = $request->filled('doctor_id') ? $request->integer('doctor_id') : null;

        return Inertia::render('doctors/slots', [
            'slots' => DoctorSlotResource::collection(
                $this->slots->paginate(DoctorSlotFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'doctor_id' => $request->input('doctor_id'),
                'status' => $request->input('status'),
                'from_date' => $request->input('from_date'),
                'to_date' => $request->input('to_date'),
                'order_by' => $request->input('order_by', 'starts_at'),
                'order_direction' => $request->input('order_direction', 'asc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'doctors' => DoctorResource::collection($this->doctors->listAll())->resolve(),
            'schedules' => DoctorScheduleResource::collection($this->schedules->listByDoctor($doctorId))->resolve(),
            'leaves' => DoctorLeaveResource::collection($this->leaves->listByDoctor($doctorId))->resolve(),
        ]);
    }

    public function store(StoreDoctorSlotRequest $request): RedirectResponse
    {
        Gate::authorize('create', DoctorSlot::class);

        $this->slots->create(DoctorSlotDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Slot created.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function generate(GenerateDoctorSlotsRequest $request): RedirectResponse
    {
        Gate::authorize('create', DoctorSlot::class);

        $count = $this->slots->generateFromSchedules(GenerateDoctorSlotsDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Generated :count slot(s).', ['count' => $count]),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function update(UpdateDoctorSlotRequest $request, DoctorSlot $doctorSlot): RedirectResponse
    {
        Gate::authorize('update', $doctorSlot);

        $this->slots->update($doctorSlot, DoctorSlotDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Slot updated.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function destroy(DoctorSlot $doctorSlot): RedirectResponse
    {
        Gate::authorize('delete', $doctorSlot);

        try {
            $this->slots->delete($doctorSlot);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => __('Slot deleted.'),
            ]);
        } catch (DomainException $exception) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => $exception->getMessage(),
            ]);
        }

        return back(fallback: route('doctor-slots.index'));
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (DoctorSlotStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            DoctorSlotStatus::cases(),
        );
    }
}
