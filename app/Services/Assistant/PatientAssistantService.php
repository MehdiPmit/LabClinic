<?php

namespace App\Services\Assistant;

use App\DTOs\Assistant\PatientAssistantQuestionDTO;
use App\Enums\AssistantMode;
use App\Enums\PatientAssistantMessageRole;
use App\Models\PatientAssistantConversation;
use App\Models\User;
use App\Repositories\Contracts\PatientAssistantRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Laravel\Ai\Messages\Message;

class PatientAssistantService
{
    public function __construct(
        protected PatientAssistantRepositoryInterface $conversations,
        protected PatientAssistantResponder $responder,
    ) {}

    public function modeFor(User $user): AssistantMode
    {
        return $user->isAdmin() ? AssistantMode::ADMIN : AssistantMode::PATIENT;
    }

    public function conversationFor(User $user): ?PatientAssistantConversation
    {
        return $this->conversations->findForUser($user);
    }

    public function conversationWithMessages(int|string $id): ?PatientAssistantConversation
    {
        return $this->conversations->findByIdWithMessages($id);
    }

    /**
     * @return LengthAwarePaginator<int, PatientAssistantConversation>
     */
    public function paginateAll(): LengthAwarePaginator
    {
        return $this->conversations->paginateAll();
    }

    public function send(User $user, PatientAssistantQuestionDTO $dto): void
    {
        if (blank(config('ai.providers.groq.key'))) {
            throw ValidationException::withMessages([
                'message' => __('The clinic AI assistant is not configured. Please contact the administrator.'),
            ]);
        }

        $mode = $this->modeFor($user);
        $context = $this->conversations->clinicContextFor($user);
        $conversation = $this->conversations->findForUser($user);
        $history = $conversation === null
            ? []
            : array_values(
                $this->conversations->recentMessages($conversation)
                    ->map(fn ($message): Message => new Message($message->role->value, $message->content))
                    ->all(),
            );
        $reply = $this->responder->respond($dto->message, $context, $history, $mode);

        DB::transaction(function () use ($user, $conversation, $dto, $reply): void {
            $conversation ??= $this->conversations->getOrCreateForUser($user);

            $this->conversations->createMessage(
                $conversation,
                PatientAssistantMessageRole::USER,
                $dto->message,
            );

            $this->conversations->createMessage(
                $conversation,
                PatientAssistantMessageRole::ASSISTANT,
                $reply,
            );
        });
    }
}
