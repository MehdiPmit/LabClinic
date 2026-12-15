<?php

namespace App\Http\Controllers\Doctor;

use App\DTOs\Doctor\DoctorDTO;
use App\DTOs\Doctor\DoctorFilterDTO;
use App\Enums\DoctorStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\StoreDoctorRequest;
use App\Http\Requests\Doctor\UpdateDoctorRequest;
use App\Http\Resources\Doctor\DepartmentResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Models\Doctor;
use App\Services\Doctor\DepartmentService;
use App\Services\Doctor\DoctorService;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DoctorController extends Controller
{
    public function __construct(
        private readonly DoctorService $doctors,
        private readonly DepartmentService $departments,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Doctor::class);

        return Inertia::render('doctors/index', [
            'doctors' => DoctorResource::collection(
                $this->doctors->paginate(DoctorFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'department_id' => $request->input('department_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'departments' => DepartmentResource::collection($this->departments->listAll())->resolve(),
        ]);
    }

    public function store(StoreDoctorRequest $request): RedirectResponse
    {
        Gate::authorize('create', Doctor::class);

        $this->doctors->create(DoctorDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor created.'),
        ]);

        return to_route('doctors.index');
    }

    public function update(UpdateDoctorRequest $request, Doctor $doctor): RedirectResponse
    {
        Gate::authorize('update', $doctor);

        $this->doctors->update($doctor, DoctorDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor updated.'),
        ]);

        return to_route('doctors.index');
    }

    public function destroy(Doctor $doctor): RedirectResponse
    {
        Gate::authorize('delete', $doctor);

        try {
            $this->doctors->delete($doctor);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => __('Doctor deleted.'),
            ]);
        } catch (DomainException $exception) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => $exception->getMessage(),
            ]);
        }

        return to_route('doctors.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (DoctorStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            DoctorStatus::cases(),
        );
    }
}
