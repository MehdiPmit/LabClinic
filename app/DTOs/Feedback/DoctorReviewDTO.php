<?php

namespace App\DTOs\Feedback;

use App\Enums\DoctorReviewStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class DoctorReviewDTO
{
    public function __construct(
        public int $appointmentId,
        public int $rating,
        public ?string $comment = null,
        public DoctorReviewStatus $status = DoctorReviewStatus::PENDING,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            appointmentId: (int) $data['appointment_id'],
            rating: (int) $data['rating'],
            comment: isset($data['comment']) && $data['comment'] !== '' ? (string) $data['comment'] : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? DoctorReviewStatus::from((string) $data['status'])
                : DoctorReviewStatus::PENDING,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'appointment_id' => $this->appointmentId,
            'rating' => $this->rating,
            'comment' => $this->comment,
            'status' => $this->status->value,
        ];
    }
}
