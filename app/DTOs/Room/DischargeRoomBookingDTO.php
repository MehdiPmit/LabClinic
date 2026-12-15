<?php

namespace App\DTOs\Room;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;

final readonly class DischargeRoomBookingDTO
{
    public function __construct(
        public ?string $checkedOutAt = null,
        public float $doctorFee = 0.0,
        public float $discount = 0.0,
        public bool $collectPayment = false,
        public float $paymentAmount = 0.0,
        public ?PaymentMethod $paymentMethod = null,
        public ?string $paymentReference = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            checkedOutAt: isset($data['checked_out_at']) && $data['checked_out_at'] !== '' ? (string) $data['checked_out_at'] : null,
            doctorFee: isset($data['doctor_fee']) ? (float) $data['doctor_fee'] : 0.0,
            discount: isset($data['discount']) ? (float) $data['discount'] : 0.0,
            collectPayment: (bool) ($data['collect_payment'] ?? false),
            paymentAmount: isset($data['payment_amount']) ? (float) $data['payment_amount'] : 0.0,
            paymentMethod: isset($data['payment_method']) && $data['payment_method'] !== ''
                ? PaymentMethod::from((string) $data['payment_method'])
                : null,
            paymentReference: isset($data['payment_reference']) && trim((string) $data['payment_reference']) !== ''
                ? trim((string) $data['payment_reference'])
                : null,
        );
    }
}
