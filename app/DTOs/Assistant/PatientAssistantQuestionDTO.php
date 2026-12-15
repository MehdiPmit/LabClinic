<?php

namespace App\DTOs\Assistant;

use App\Http\Requests\Assistant\StorePatientAssistantMessageRequest;

final readonly class PatientAssistantQuestionDTO
{
    public function __construct(
        public string $message,
    ) {}

    public static function fromRequest(StorePatientAssistantMessageRequest $request): self
    {
        /** @var array{message: string} $validated */
        $validated = $request->validated();

        return new self($validated['message']);
    }
}
