<?php

namespace App\Http\Controllers\Feedback;

use App\DTOs\Feedback\FeedbackDTO;
use App\DTOs\Feedback\FeedbackFilterDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Feedback\StoreFeedbackRequest;
use App\Http\Requests\Feedback\UpdateFeedbackRequest;
use App\Http\Resources\Feedback\FeedbackResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\Feedback;
use App\Services\Feedback\FeedbackService;
use App\Services\Patient\PatientService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FeedbackController extends Controller
{
    public function __construct(
        private readonly FeedbackService $feedback,
        private readonly PatientService $patients,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Feedback::class);

        $user = $request->user();
        $filters = FeedbackFilterDTO::fromRequest($request);
        $patients = $this->patients->listAll();

        if ($user !== null && ! $user->can('feedback.view.all')) {
            $patient = $user->patient;
            $filters = $filters->withPatientId($patient->id ?? -1);
            $patients = $patient !== null ? collect([$patient]) : collect();
        }

        return Inertia::render('feedback/index', [
            'feedback' => FeedbackResource::collection(
                $this->feedback->paginate($filters),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'rating' => $request->input('rating'),
                'reviewed' => $request->input('reviewed'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'patients' => PatientResource::collection($patients)->resolve(),
        ]);
    }

    public function store(StoreFeedbackRequest $request): RedirectResponse
    {
        Gate::authorize('create', Feedback::class);

        $this->feedback->create(FeedbackDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Feedback recorded.'),
        ]);

        return to_route('feedback.index');
    }

    public function update(UpdateFeedbackRequest $request, Feedback $feedback): RedirectResponse
    {
        Gate::authorize('update', $feedback);

        $this->feedback->update($feedback, FeedbackDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Feedback updated.'),
        ]);

        return to_route('feedback.index');
    }

    public function markReviewed(Feedback $feedback): RedirectResponse
    {
        Gate::authorize('review', $feedback);

        $this->feedback->markReviewed($feedback);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Feedback marked as reviewed.'),
        ]);

        return to_route('feedback.index');
    }

    public function destroy(Feedback $feedback): RedirectResponse
    {
        Gate::authorize('delete', $feedback);

        $this->feedback->delete($feedback);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Feedback deleted.'),
        ]);

        return to_route('feedback.index');
    }
}
