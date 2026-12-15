<?php

namespace App\Http\Resources\Billing;

use App\Http\Resources\User\UserResource;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Refund
 */
class RefundResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'payment_id' => $this->payment_id,
            'amount' => (float) $this->amount,
            'reason' => $this->reason,
            'reference' => $this->reference,
            'refunded_at' => $this->refunded_at->toIso8601String(),
            'processed_by' => $this->processed_by,
            'payment' => $this->whenLoaded(
                'payment',
                fn () => PaymentResource::make($this->payment)->resolve($request),
            ),
            'processor' => $this->whenLoaded(
                'processor',
                fn () => UserResource::make($this->processor)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
