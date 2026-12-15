<?php

namespace App\Http\Controllers\Doctor;

use App\DTOs\Doctor\DepartmentDTO;
use App\DTOs\Doctor\DepartmentFilterDTO;
use App\Enums\DepartmentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\StoreDepartmentRequest;
use App\Http\Requests\Doctor\UpdateDepartmentRequest;
use App\Http\Resources\Doctor\DepartmentResource;
use App\Models\Department;
use App\Services\Doctor\DepartmentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DepartmentController extends Controller
{
    public function __construct(
        private readonly DepartmentService $departments,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Department::class);

        return Inertia::render('departments/index', [
            'departments' => DepartmentResource::collection(
                $this->departments->paginate(DepartmentFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'name'),
                'order_direction' => $request->input('order_direction', 'asc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function store(StoreDepartmentRequest $request): RedirectResponse
    {
        Gate::authorize('create', Department::class);

        $this->departments->create(DepartmentDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Department created.'),
        ]);

        return to_route('departments.index');
    }

    public function update(UpdateDepartmentRequest $request, Department $department): RedirectResponse
    {
        Gate::authorize('update', $department);

        $this->departments->update($department, DepartmentDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Department updated.'),
        ]);

        return to_route('departments.index');
    }

    public function destroy(Department $department): RedirectResponse
    {
        Gate::authorize('delete', $department);

        $this->departments->delete($department);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Department deleted.'),
        ]);

        return to_route('departments.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (DepartmentStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            DepartmentStatus::cases(),
        );
    }
}
