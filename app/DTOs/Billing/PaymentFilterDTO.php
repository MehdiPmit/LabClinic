<?php

namespace App\DTOs\Billing;

use App\Enums\PaymentMethod;
use Illuminate\Http\Request;

final readonly class PaymentFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $billId = null,
        public ?PaymentMethod $method = null,
        public string $orderBy = 'paid_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            billId: $request->filled('bill_id') ? $request->integer('bill_id') : null,
            method: $request->filled('method')
                ? PaymentMethod::tryFrom((string) $request->input('method'))
                : null,
            orderBy: (string) $request->input('order_by', 'paid_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
