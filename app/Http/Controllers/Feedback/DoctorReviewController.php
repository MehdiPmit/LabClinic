<?php

namespace App\Http\Controllers\Feedback;

use App\DTOs\Feedback\DoctorReviewDTO;
use App\DTOs\Feedback\DoctorReviewFilterDTO;
use App\Enums\DoctorReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Feedback\StoreDoctorReviewRequest;
use App\Http\Requests\Feedback\UpdateDoctorReviewRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Feedback\DoctorReviewResource;
use App\Models\DoctorReview;
use App\Services\Appointment\AppointmentService;
use App\Services\Feedback\DoctorReviewService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DoctorReviewController extends Controller
{
    public function __construct(
        private readonly DoctorReviewService $reviews,
        private readonly AppointmentService $appointments,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', DoctorReview::class);

        $user = $request->user();
        $filters = DoctorReviewFilterDTO::fromRequest($request);
        $appointments = $this->appointments->listForSelect();

        if ($user !== null && ! $user->can('doctor-review.view.all')) {
            $patientId = $user->patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $appointments = $appointments->filter(
                fn ($appointment): bool => $appointment->patient_id === $patientId,
            )->values();
        }

        return Inertia::render('feedback/doctor-reviews', [
            'reviews' => DoctorReviewResource::collection(
                $this->reviews->paginate($filters),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
                'rating' => $request->input('rating'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'appointments' => AppointmentResource::collection($appointments)->resolve(),
        ]);
    }

    public function store(StoreDoctorReviewRequest $request): RedirectResponse
    {
        Gate::authorize('create', DoctorReview::class);

        $this->reviews->create(DoctorReviewDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor review submitted.'),
        ]);

        return to_route('doctor-reviews.index');
    }

    public function update(UpdateDoctorReviewRequest $request, DoctorReview $doctorReview): RedirectResponse
    {
        Gate::authorize('update', $doctorReview);

        $this->reviews->update($doctorReview, DoctorReviewDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor review updated.'),
        ]);

        return to_route('doctor-reviews.index');
    }

    public function destroy(DoctorReview $doctorReview): RedirectResponse
    {
        Gate::authorize('delete', $doctorReview);

        $this->reviews->delete($doctorReview);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor review deleted.'),
        ]);

        return to_route('doctor-reviews.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (DoctorReviewStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            DoctorReviewStatus::cases(),
        );
    }
}
