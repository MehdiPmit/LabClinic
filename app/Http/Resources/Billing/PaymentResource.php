<?php

namespace App\Http\Resources\Billing;

use App\Http\Resources\User\UserResource;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Payment
 */
class PaymentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $amount = (float) $this->amount;
        $refundedAmount = $this->relationLoaded('refunds')
            ? round((float) $this->refunds->sum(fn (Refund $refund): float => (float) $refund->amount), 2)
            : 0.0;
        $refundableAmount = round(max(0.0, $amount - $refundedAmount), 2);

        return [
            'id' => $this->id,
            'bill_id' => $this->bill_id,
            'receipt_no' => $this->receipt_no,
            'amount' => $amount,
            'refunded_amount' => $refundedAmount,
            'refundable_amount' => $refundableAmount,
            'method' => $this->method->value,
            'method_label' => $this->method->label(),
            'reference' => $this->reference,
            'paid_at' => $this->paid_at->toIso8601String(),
            'received_by' => $this->received_by,
            'bill' => $this->whenLoaded(
                'bill',
                fn () => BillResource::make($this->bill)->resolve($request),
            ),
            'receiver' => $this->whenLoaded(
                'receiver',
                fn () => UserResource::make($this->receiver)->resolve($request),
            ),
            'refunds' => $this->whenLoaded(
                'refunds',
                fn () => RefundResource::collection($this->refunds)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
