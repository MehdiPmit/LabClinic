<?php

namespace App\DTOs\Billing;

use Illuminate\Foundation\Http\FormRequest;

final readonly class RefundDTO
{
    public function __construct(
        public int $paymentId,
        public string $amount,
        public string $reason,
        public string $refundedAt,
        public ?string $reference = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            paymentId: (int) $data['payment_id'],
            amount: number_format((float) $data['amount'], 2, '.', ''),
            reason: (string) $data['reason'],
            refundedAt: (string) ($data['refunded_at'] ?? now()->toDateTimeString()),
            reference: isset($data['reference']) && $data['reference'] !== '' ? (string) $data['reference'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'payment_id' => $this->paymentId,
            'amount' => $this->amount,
            'reason' => $this->reason,
            'reference' => $this->reference,
            'refunded_at' => $this->refundedAt,
        ];
    }
}
