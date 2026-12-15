<?php

namespace App\DTOs\Clinical;

use App\Enums\FollowUpStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class FollowUpDTO
{
    public function __construct(
        public int $consultationId,
        public string $visitDate,
        public FollowUpStatus $status = FollowUpStatus::PENDING,
        public ?string $notes = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            consultationId: (int) $data['consultation_id'],
            visitDate: (string) $data['visit_date'],
            status: isset($data['status']) && $data['status'] !== ''
                ? FollowUpStatus::from((string) $data['status'])
                : FollowUpStatus::PENDING,
            notes: isset($data['notes']) && $data['notes'] !== '' ? (string) $data['notes'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'consultation_id' => $this->consultationId,
            'visit_date' => $this->visitDate,
            'status' => $this->status->value,
            'notes' => $this->notes,
        ];
    }
}
