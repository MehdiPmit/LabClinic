<?php

namespace App\DTOs\Clinical;

use App\Enums\MedicineStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class MedicineDTO
{
    public function __construct(
        public string $name,
        public string $mrpPrice = '0.00',
        public int $packSize = 1,
        public string $piecePrice = '0.00',
        public ?string $informationUrl = null,
        public MedicineStatus $status = MedicineStatus::ACTIVE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $mrp = isset($data['mrp_price']) && $data['mrp_price'] !== ''
            ? (float) $data['mrp_price']
            : 0.0;
        $packSize = isset($data['pack_size']) && (int) $data['pack_size'] >= 1
            ? (int) $data['pack_size']
            : 1;
        $piecePrice = isset($data['piece_price']) && $data['piece_price'] !== ''
            ? (float) $data['piece_price']
            : round($mrp / $packSize, 2);

        return new self(
            name: (string) $data['name'],
            mrpPrice: number_format($mrp, 2, '.', ''),
            packSize: $packSize,
            piecePrice: number_format($piecePrice, 2, '.', ''),
            informationUrl: isset($data['information_url']) && $data['information_url'] !== ''
                ? (string) $data['information_url']
                : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? MedicineStatus::from((string) $data['status'])
                : MedicineStatus::ACTIVE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'mrp_price' => $this->mrpPrice,
            'pack_size' => $this->packSize,
            'piece_price' => $this->piecePrice,
            'information_url' => $this->informationUrl,
            'status' => $this->status->value,
        ];
    }
}
