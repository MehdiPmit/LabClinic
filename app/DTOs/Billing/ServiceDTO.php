<?php

namespace App\DTOs\Billing;

use App\Enums\ServiceStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class ServiceDTO
{
    public function __construct(
        public string $name,
        public string $price,
        public ServiceStatus $status = ServiceStatus::ACTIVE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            name: (string) $data['name'],
            price: number_format((float) $data['price'], 2, '.', ''),
            status: isset($data['status']) && $data['status'] !== ''
                ? ServiceStatus::from((string) $data['status'])
                : ServiceStatus::ACTIVE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'price' => $this->price,
            'status' => $this->status->value,
        ];
    }
}
