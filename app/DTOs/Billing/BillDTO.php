<?php

namespace App\DTOs\Billing;

use App\Enums\BillStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class BillDTO
{
    /**
     * @param  array<int, BillItemDTO>  $items
     */
    public function __construct(
        public int $patientId,
        public string $issuedAt,
        public string $discount = '0.00',
        public ?string $billNo = null,
        public BillStatus $status = BillStatus::ISSUED,
        public ?string $cancelReason = null,
        public array $items = [],
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        /** @var array<int, array<string, mixed>> $rawItems */
        $rawItems = $data['items'] ?? [];
        $items = array_map(
            fn (array $item): BillItemDTO => BillItemDTO::fromArray($item),
            $rawItems,
        );

        return new self(
            patientId: (int) $data['patient_id'],
            issuedAt: (string) ($data['issued_at'] ?? now()->toDateTimeString()),
            discount: number_format((float) ($data['discount'] ?? 0), 2, '.', ''),
            billNo: isset($data['bill_no']) && $data['bill_no'] !== '' ? (string) $data['bill_no'] : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? BillStatus::from((string) $data['status'])
                : BillStatus::ISSUED,
            cancelReason: isset($data['cancel_reason']) && $data['cancel_reason'] !== ''
                ? (string) $data['cancel_reason']
                : null,
            items: $items,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'patient_id' => $this->patientId,
            'status' => $this->status->value,
            'issued_at' => $this->issuedAt,
            'discount' => $this->discount,
            'cancel_reason' => $this->cancelReason,
        ];

        if ($this->billNo !== null) {
            $attributes['bill_no'] = $this->billNo;
        }

        return $attributes;
    }
}
