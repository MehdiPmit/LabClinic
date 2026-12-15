<?php

namespace App\DTOs\Billing;

use Illuminate\Http\Request;

final readonly class RefundFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $paymentId = null,
        public string $orderBy = 'refunded_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            paymentId: $request->filled('payment_id') ? $request->integer('payment_id') : null,
            orderBy: (string) $request->input('order_by', 'refunded_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
