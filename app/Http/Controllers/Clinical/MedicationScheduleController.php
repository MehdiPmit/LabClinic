<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Clinical\MedicationScheduleDTO;
use App\DTOs\Clinical\MedicationScheduleFilterDTO;
use App\Enums\MedicationScheduleStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinical\StoreMedicationScheduleRequest;
use App\Http\Requests\Clinical\UpdateMedicationScheduleRequest;
use App\Http\Resources\Clinical\MedicationScheduleResource;
use App\Http\Resources\Clinical\PrescriptionItemResource;
use App\Models\MedicationSchedule;
use App\Services\Clinical\MedicationScheduleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MedicationScheduleController extends Controller
{
    public function __construct(
        private readonly MedicationScheduleService $schedules,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', MedicationSchedule::class);

        return Inertia::render('clinical/medication-schedules', [
            'schedules' => MedicationScheduleResource::collection(
                $this->schedules->paginate(MedicationScheduleFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'prescription_item_id' => $request->input('prescription_item_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'start_date'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'prescriptionItems' => PrescriptionItemResource::collection(
                $this->schedules->listPrescriptionItemsForSelect(),
            )->resolve(),
        ]);
    }

    public function store(StoreMedicationScheduleRequest $request): RedirectResponse
    {
        Gate::authorize('create', MedicationSchedule::class);

        $this->schedules->create(MedicationScheduleDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medication schedule created.'),
        ]);

        return to_route('medication-schedules.index');
    }

    public function update(UpdateMedicationScheduleRequest $request, MedicationSchedule $medicationSchedule): RedirectResponse
    {
        Gate::authorize('update', $medicationSchedule);

        $this->schedules->update($medicationSchedule, MedicationScheduleDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medication schedule updated.'),
        ]);

        return to_route('medication-schedules.index');
    }

    public function destroy(MedicationSchedule $medicationSchedule): RedirectResponse
    {
        Gate::authorize('delete', $medicationSchedule);

        $this->schedules->delete($medicationSchedule);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medication schedule deleted.'),
        ]);

        return to_route('medication-schedules.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (MedicationScheduleStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            MedicationScheduleStatus::cases(),
        );
    }
}
