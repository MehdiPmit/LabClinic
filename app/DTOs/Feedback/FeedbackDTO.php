<?php

namespace App\DTOs\Feedback;

use Illuminate\Foundation\Http\FormRequest;

final readonly class FeedbackDTO
{
    public function __construct(
        public int $patientId,
        public int $rating,
        public ?string $comment = null,
        public bool $markReviewed = false,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: (int) $data['patient_id'],
            rating: (int) $data['rating'],
            comment: isset($data['comment']) && $data['comment'] !== '' ? (string) $data['comment'] : null,
            markReviewed: (bool) ($data['mark_reviewed'] ?? false),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'patient_id' => $this->patientId,
            'rating' => $this->rating,
            'comment' => $this->comment,
        ];
    }
}
