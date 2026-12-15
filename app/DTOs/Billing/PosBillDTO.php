<?php

namespace App\DTOs\Billing;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;

final readonly class PosBillDTO
{
    /**
     * @param  list<BillItemDTO>  $items
     * @param  list<array{method: PaymentMethod, amount: float, reference: ?string}>  $payments
     */
    public function __construct(
        public ?int $patientId,
        public ?string $patientName,
        public ?string $patientPhone,
        public ?int $patientAge,
        public array $items,
        public string $discountType = 'none',
        public float $discountValue = 0.0,
        public bool $collectPayment = true,
        public array $payments = [],
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        /** @var array<int, array<string, mixed>> $rawItems */
        $rawItems = is_array($data['items'] ?? null) ? $data['items'] : [];
        $items = array_values(array_map(
            fn (array $item): BillItemDTO => BillItemDTO::fromArray($item),
            $rawItems,
        ));

        $rawPayments = is_array($data['payments'] ?? null) ? $data['payments'] : [];
        $payments = [];

        foreach ($rawPayments as $entry) {
            if (! is_array($entry)) {
                continue;
            }

            $amount = round((float) ($entry['amount'] ?? 0), 2);
            if ($amount <= 0) {
                continue;
            }

            $payments[] = [
                'method' => PaymentMethod::from((string) $entry['method']),
                'amount' => $amount,
                'reference' => isset($entry['reference']) && trim((string) $entry['reference']) !== ''
                    ? trim((string) $entry['reference'])
                    : null,
            ];
        }

        return new self(
            patientId: isset($data['patient_id']) && $data['patient_id'] !== '' ? (int) $data['patient_id'] : null,
            patientName: isset($data['patient_name']) && trim((string) $data['patient_name']) !== ''
                ? trim((string) $data['patient_name'])
                : null,
            patientPhone: isset($data['patient_phone']) && trim((string) $data['patient_phone']) !== ''
                ? trim((string) $data['patient_phone'])
                : null,
            patientAge: isset($data['patient_age']) && $data['patient_age'] !== '' ? (int) $data['patient_age'] : null,
            items: $items,
            discountType: isset($data['discount_type']) && $data['discount_type'] !== ''
                ? (string) $data['discount_type']
                : 'none',
            discountValue: isset($data['discount_value']) && $data['discount_value'] !== ''
                ? round((float) $data['discount_value'], 2)
                : 0.0,
            collectPayment: (bool) ($data['collect_payment'] ?? true),
            payments: $payments,
        );
    }
}
