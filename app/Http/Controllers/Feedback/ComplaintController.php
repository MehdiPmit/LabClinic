<?php

namespace App\Http\Controllers\Feedback;

use App\DTOs\Feedback\ComplaintDTO;
use App\DTOs\Feedback\ComplaintFilterDTO;
use App\Enums\ComplaintStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Feedback\StoreComplaintRequest;
use App\Http\Requests\Feedback\UpdateComplaintRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Feedback\ComplaintResource;
use App\Models\Complaint;
use App\Services\Appointment\AppointmentService;
use App\Services\Feedback\ComplaintService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintController extends Controller
{
    public function __construct(
        private readonly ComplaintService $complaints,
        private readonly AppointmentService $appointments,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Complaint::class);

        $user = $request->user();
        $filters = ComplaintFilterDTO::fromRequest($request);
        $appointments = $this->appointments->listForSelect();

        if ($user !== null && ! $user->can('complaint.view.all')) {
            $patientId = $user->patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $appointments = $appointments->filter(
                fn ($appointment): bool => $appointment->patient_id === $patientId,
            )->values();
        }

        return Inertia::render('feedback/complaints', [
            'complaints' => ComplaintResource::collection(
                $this->complaints->paginate($filters),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'appointments' => AppointmentResource::collection($appointments)->resolve(),
        ]);
    }

    public function store(StoreComplaintRequest $request): RedirectResponse
    {
        Gate::authorize('create', Complaint::class);

        $this->complaints->create(ComplaintDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Complaint logged.'),
        ]);

        return to_route('complaints.index');
    }

    public function update(UpdateComplaintRequest $request, Complaint $complaint): RedirectResponse
    {
        Gate::authorize('update', $complaint);

        $this->complaints->update($complaint, ComplaintDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Complaint updated.'),
        ]);

        return to_route('complaints.index');
    }

    public function destroy(Complaint $complaint): RedirectResponse
    {
        Gate::authorize('delete', $complaint);

        $this->complaints->delete($complaint);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Complaint deleted.'),
        ]);

        return to_route('complaints.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (ComplaintStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            ComplaintStatus::cases(),
        );
    }
}
