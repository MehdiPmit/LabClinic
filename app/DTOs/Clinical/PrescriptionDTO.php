<?php

namespace App\DTOs\Clinical;

use App\Enums\PrescriptionStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class PrescriptionDTO
{
    /**
     * @param  array<int, PrescriptionItemDTO>  $items
     */
    public function __construct(
        public int $consultationId,
        public string $issuedAt,
        public ?string $prescriptionNo = null,
        public PrescriptionStatus $status = PrescriptionStatus::DRAFT,
        public ?string $sharedAt = null,
        public array $items = [],
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        /** @var array<int, array<string, mixed>> $rawItems */
        $rawItems = $data['items'] ?? [];
        $items = array_map(
            fn (array $item): PrescriptionItemDTO => PrescriptionItemDTO::fromArray($item),
            $rawItems,
        );

        return new self(
            consultationId: (int) $data['consultation_id'],
            issuedAt: (string) ($data['issued_at'] ?? now()->toDateTimeString()),
            prescriptionNo: isset($data['prescription_no']) && $data['prescription_no'] !== ''
                ? (string) $data['prescription_no']
                : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? PrescriptionStatus::from((string) $data['status'])
                : PrescriptionStatus::DRAFT,
            sharedAt: isset($data['shared_at']) && $data['shared_at'] !== '' ? (string) $data['shared_at'] : null,
            items: $items,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'consultation_id' => $this->consultationId,
            'issued_at' => $this->issuedAt,
            'status' => $this->status->value,
            'shared_at' => $this->sharedAt,
        ];

        if ($this->prescriptionNo !== null) {
            $attributes['prescription_no'] = $this->prescriptionNo;
        }

        return $attributes;
    }
}
