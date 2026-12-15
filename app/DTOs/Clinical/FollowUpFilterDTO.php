<?php

namespace App\DTOs\Clinical;

use App\Enums\FollowUpStatus;
use Illuminate\Http\Request;

final readonly class FollowUpFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $consultationId = null,
        public ?FollowUpStatus $status = null,
        public string $orderBy = 'visit_date',
        public string $orderDirection = 'asc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            consultationId: $request->filled('consultation_id') ? $request->integer('consultation_id') : null,
            status: $request->filled('status')
                ? FollowUpStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'visit_date'),
            orderDirection: (string) $request->input('order_direction', 'asc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
