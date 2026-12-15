<?php

namespace App\DTOs\Appointment;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

final readonly class DeskAppointmentDTO
{
    /**
     * @param  list<array{method: PaymentMethod, amount: float, reference: ?string}>  $payments
     */
    public function __construct(
        public ?int $patientId,
        public ?string $patientName,
        public ?string $patientPhone,
        public ?int $patientAge,
        public int $doctorId,
        public ?int $slotId = null,
        public AppointmentStatus $status = AppointmentStatus::CHECKED_IN,
        public ?string $requestedAt = null,
        public ?float $bookedFee = null,
        public string $discountType = 'none',
        public float $discountValue = 0.0,
        public bool $collectPayment = true,
        public array $payments = [],
        public ?string $reason = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $rawPayments = is_array($data['payments'] ?? null) ? $data['payments'] : [];
        $payments = [];

        foreach ($rawPayments as $item) {
            if (! is_array($item)) {
                continue;
            }

            $amount = round((float) ($item['amount'] ?? 0), 2);
            if ($amount <= 0) {
                continue;
            }

            $payments[] = [
                'method' => PaymentMethod::from((string) $item['method']),
                'amount' => $amount,
                'reference' => isset($item['reference']) && trim((string) $item['reference']) !== ''
                    ? trim((string) $item['reference'])
                    : null,
            ];
        }

        /** @var string $timezone */
        $timezone = config('app.timezone', 'UTC');

        return new self(
            patientId: isset($data['patient_id']) && $data['patient_id'] !== '' ? (int) $data['patient_id'] : null,
            patientName: isset($data['patient_name']) && trim((string) $data['patient_name']) !== ''
                ? trim((string) $data['patient_name'])
                : null,
            patientPhone: isset($data['patient_phone']) && trim((string) $data['patient_phone']) !== ''
                ? trim((string) $data['patient_phone'])
                : null,
            patientAge: isset($data['patient_age']) && $data['patient_age'] !== '' ? (int) $data['patient_age'] : null,
            doctorId: (int) $data['doctor_id'],
            slotId: isset($data['slot_id']) && $data['slot_id'] !== '' ? (int) $data['slot_id'] : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? AppointmentStatus::from((string) $data['status'])
                : AppointmentStatus::CHECKED_IN,
            requestedAt: isset($data['requested_at']) && $data['requested_at'] !== ''
                ? Carbon::parse((string) $data['requested_at'])->timezone($timezone)->format('Y-m-d H:i:s')
                : null,
            bookedFee: isset($data['booked_fee']) && $data['booked_fee'] !== ''
                ? round((float) $data['booked_fee'], 2)
                : null,
            discountType: isset($data['discount_type']) && $data['discount_type'] !== ''
                ? (string) $data['discount_type']
                : 'none',
            discountValue: isset($data['discount_value']) && $data['discount_value'] !== ''
                ? round((float) $data['discount_value'], 2)
                : 0.0,
            collectPayment: (bool) ($data['collect_payment'] ?? true),
            payments: $payments,
            reason: isset($data['reason']) && trim((string) $data['reason']) !== ''
                ? trim((string) $data['reason'])
                : null,
        );
    }
}
