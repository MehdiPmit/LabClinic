<?php

namespace App\DTOs\Billing;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;

final readonly class PaymentDTO
{
    public function __construct(
        public int $billId,
        public string $amount,
        public PaymentMethod $method,
        public string $paidAt,
        public ?string $receiptNo = null,
        public ?string $reference = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            billId: (int) $data['bill_id'],
            amount: number_format((float) $data['amount'], 2, '.', ''),
            method: PaymentMethod::from((string) $data['method']),
            paidAt: (string) ($data['paid_at'] ?? now()->toDateTimeString()),
            receiptNo: isset($data['receipt_no']) && $data['receipt_no'] !== '' ? (string) $data['receipt_no'] : null,
            reference: isset($data['reference']) && $data['reference'] !== '' ? (string) $data['reference'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'bill_id' => $this->billId,
            'amount' => $this->amount,
            'method' => $this->method->value,
            'reference' => $this->reference,
            'paid_at' => $this->paidAt,
        ];

        if ($this->receiptNo !== null) {
            $attributes['receipt_no'] = $this->receiptNo;
        }

        return $attributes;
    }
}
