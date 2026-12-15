<?php

namespace App\DTOs\Doctor;

use App\Enums\DepartmentStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class DepartmentDTO
{
    public function __construct(
        public string $name,
        public DepartmentStatus $status = DepartmentStatus::ACTIVE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            name: (string) $data['name'],
            status: isset($data['status']) && $data['status'] !== ''
                ? DepartmentStatus::from((string) $data['status'])
                : DepartmentStatus::ACTIVE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'status' => $this->status->value,
        ];
    }
}
