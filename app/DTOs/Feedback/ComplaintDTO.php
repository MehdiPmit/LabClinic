<?php

namespace App\DTOs\Feedback;

use App\Enums\ComplaintStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class ComplaintDTO
{
    public function __construct(
        public int $appointmentId,
        public string $message,
        public ComplaintStatus $status = ComplaintStatus::OPEN,
        public ?string $response = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            appointmentId: (int) $data['appointment_id'],
            message: (string) $data['message'],
            status: isset($data['status']) && $data['status'] !== ''
                ? ComplaintStatus::from((string) $data['status'])
                : ComplaintStatus::OPEN,
            response: isset($data['response']) && $data['response'] !== '' ? (string) $data['response'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'appointment_id' => $this->appointmentId,
            'message' => $this->message,
            'status' => $this->status->value,
            'response' => $this->response,
        ];
    }
}
