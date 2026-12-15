<?php

namespace App\Http\Controllers\Assistant;

use App\DTOs\Assistant\PatientAssistantQuestionDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Assistant\StorePatientAssistantMessageRequest;
use App\Http\Resources\Assistant\PatientAssistantConversationResource;
use App\Models\PatientAssistantConversation;
use App\Services\Assistant\PatientAssistantService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PatientAssistantController extends Controller
{
    public function index(Request $request, PatientAssistantService $service): Response|JsonResponse
    {
        Gate::authorize('chat', PatientAssistantConversation::class);

        $conversation = $this->conversationData($request, $service);
        $mode = $service->modeFor($request->user())->value;

        if ($request->expectsJson()) {
            return response()->json([
                'conversation' => $conversation,
                'mode' => $mode,
            ]);
        }

        return Inertia::render('patient-assistant/index', [
            'conversation' => $conversation,
            'mode' => $mode,
        ]);
    }

    public function store(
        StorePatientAssistantMessageRequest $request,
        PatientAssistantService $service,
    ): RedirectResponse|JsonResponse {
        Gate::authorize('chat', PatientAssistantConversation::class);

        $service->send($request->user(), PatientAssistantQuestionDTO::fromRequest($request));

        if ($request->expectsJson()) {
            return response()->json([
                'conversation' => $this->conversationData($request, $service),
                'mode' => $service->modeFor($request->user())->value,
            ]);
        }

        return to_route('patient-assistant.index');
    }

    public function adminIndex(Request $request, PatientAssistantService $service): Response
    {
        Gate::authorize('patient-assistant.view.all');

        return Inertia::render('patient-assistant/admin', [
            'conversations' => PatientAssistantConversationResource::collection($service->paginateAll()),
        ]);
    }

    public function show(
        Request $request,
        PatientAssistantConversation $conversation,
        PatientAssistantService $service,
    ): Response {
        Gate::authorize('view', $conversation);

        $conversation = $service->conversationWithMessages($conversation->id);

        abort_if($conversation === null, 404);

        return Inertia::render('patient-assistant/show', [
            'conversation' => PatientAssistantConversationResource::make($conversation)->resolve($request),
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function conversationData(Request $request, PatientAssistantService $service): ?array
    {
        $conversation = $service->conversationFor($request->user());

        return $conversation === null
            ? null
            : PatientAssistantConversationResource::make($conversation)->resolve($request);
    }
}
