<?php

namespace App\Repositories\Contracts;

use App\Enums\PatientAssistantMessageRole;
use App\Models\PatientAssistantConversation;
use App\Models\PatientAssistantMessage;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface PatientAssistantRepositoryInterface
{
    public function findForUser(User $user): ?PatientAssistantConversation;

    public function getOrCreateForUser(User $user): PatientAssistantConversation;

    public function findByIdWithMessages(int|string $id): ?PatientAssistantConversation;

    /**
     * @return Collection<int, PatientAssistantMessage>
     */
    public function recentMessages(PatientAssistantConversation $conversation, int $limit = 20): Collection;

    public function createMessage(
        PatientAssistantConversation $conversation,
        PatientAssistantMessageRole $role,
        string $content,
    ): PatientAssistantMessage;

    /**
     * @return LengthAwarePaginator<int, PatientAssistantConversation>
     */
    public function paginateAll(int $perPage = 20): LengthAwarePaginator;

    public function clinicContextFor(User $user): string;
}
