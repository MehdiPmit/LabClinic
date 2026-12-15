<?php

namespace App\Http\Controllers\Patient;

use App\DTOs\Patient\PatientMatchReviewDTO;
use App\DTOs\Patient\PatientMatchReviewFilterDTO;
use App\Enums\PatientMatchDecision;
use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\StorePatientMatchReviewRequest;
use App\Http\Requests\Patient\UpdatePatientMatchReviewRequest;
use App\Http\Resources\Patient\PatientMatchReviewResource;
use App\Models\PatientMatchReview;
use App\Services\Patient\PatientMatchReviewService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PatientMatchReviewController extends Controller
{
    public function __construct(
        private readonly PatientMatchReviewService $reviews,
    ) {}

    /**
     * List patient match reviews.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PatientMatchReview::class);

        return Inertia::render('patients/match-reviews', [
            'reviews' => PatientMatchReviewResource::collection(
                $this->reviews->paginate(PatientMatchReviewFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'decision' => $request->input('decision'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'decisions' => $this->decisionOptions(),
        ]);
    }

    /**
     * Record a new patient match review decision.
     */
    public function store(StorePatientMatchReviewRequest $request): RedirectResponse
    {
        Gate::authorize('create', PatientMatchReview::class);

        $this->reviews->create(PatientMatchReviewDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Match review saved.'),
        ]);

        return back();
    }

    /**
     * Update a patient match review decision.
     */
    public function update(UpdatePatientMatchReviewRequest $request, PatientMatchReview $patientMatchReview): RedirectResponse
    {
        Gate::authorize('update', $patientMatchReview);

        $this->reviews->update(
            $patientMatchReview,
            PatientMatchReviewDTO::fromRequest(
                $request,
                $patientMatchReview->patient_id,
                $patientMatchReview->candidate_id,
            ),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Match review updated.'),
        ]);

        return back();
    }

    /**
     * Delete a patient match review.
     */
    public function destroy(PatientMatchReview $patientMatchReview): RedirectResponse
    {
        Gate::authorize('delete', $patientMatchReview);

        $this->reviews->delete($patientMatchReview);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Match review deleted.'),
        ]);

        return back();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function decisionOptions(): array
    {
        return array_map(
            fn (PatientMatchDecision $decision): array => [
                'value' => $decision->value,
                'label' => $decision->label(),
            ],
            PatientMatchDecision::cases(),
        );
    }
}
