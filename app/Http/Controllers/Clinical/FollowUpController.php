<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Clinical\FollowUpDTO;
use App\DTOs\Clinical\FollowUpFilterDTO;
use App\Enums\FollowUpStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinical\StoreFollowUpRequest;
use App\Http\Requests\Clinical\UpdateFollowUpRequest;
use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Clinical\FollowUpResource;
use App\Models\FollowUp;
use App\Services\Clinical\ConsultationService;
use App\Services\Clinical\FollowUpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FollowUpController extends Controller
{
    public function __construct(
        private readonly FollowUpService $followUps,
        private readonly ConsultationService $consultations,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', FollowUp::class);

        return Inertia::render('clinical/follow-ups', [
            'followUps' => FollowUpResource::collection(
                $this->followUps->paginate(FollowUpFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'consultation_id' => $request->input('consultation_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'visit_date'),
                'order_direction' => $request->input('order_direction', 'asc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'consultations' => ConsultationResource::collection($this->consultations->listForSelect())->resolve(),
        ]);
    }

    public function store(StoreFollowUpRequest $request): RedirectResponse
    {
        Gate::authorize('create', FollowUp::class);

        $this->followUps->create(FollowUpDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Follow-up scheduled.'),
        ]);

        return to_route('follow-ups.index');
    }

    public function update(UpdateFollowUpRequest $request, FollowUp $followUp): RedirectResponse
    {
        Gate::authorize('update', $followUp);

        $this->followUps->update($followUp, FollowUpDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Follow-up updated.'),
        ]);

        return to_route('follow-ups.index');
    }

    public function destroy(FollowUp $followUp): RedirectResponse
    {
        Gate::authorize('delete', $followUp);

        $this->followUps->delete($followUp);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Follow-up deleted.'),
        ]);

        return to_route('follow-ups.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (FollowUpStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            FollowUpStatus::cases(),
        );
    }
}
