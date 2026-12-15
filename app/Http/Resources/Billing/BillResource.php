<?php

namespace App\Http\Resources\Billing;

use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\User\UserResource;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Bill
 */
class BillResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $discount = (float) $this->discount;

        $subtotal = $this->relationLoaded('items')
            ? round((float) $this->items->sum(
                fn (BillItem $item): float => (float) $item->quantity * (float) $item->unit_price,
            ), 2)
            : 0.0;

        $total = round(max(0.0, $subtotal - $discount), 2);

        $paidAmount = $this->relationLoaded('payments')
            ? round((float) $this->payments->sum(fn (Payment $payment): float => (float) $payment->amount), 2)
            : 0.0;

        $refundedAmount = $this->relationLoaded('payments')
            ? round((float) $this->payments->sum(
                fn (Payment $payment): float => $payment->relationLoaded('refunds')
                    ? (float) $payment->refunds->sum(fn (Refund $refund): float => (float) $refund->amount)
                    : 0.0,
            ), 2)
            : 0.0;

        $netPaid = round(max(0.0, $paidAmount - $refundedAmount), 2);
        $balanceDue = round(max(0.0, $total - $netPaid), 2);

        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'bill_no' => $this->bill_no,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'issued_at' => $this->issued_at->toIso8601String(),
            'discount' => $discount,
            'subtotal' => $subtotal,
            'total' => $total,
            'paid_amount' => $paidAmount,
            'refunded_amount' => $refundedAmount,
            'net_paid' => $netPaid,
            'balance_due' => $balanceDue,
            'created_by' => $this->created_by,
            'cancel_reason' => $this->cancel_reason,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'creator' => $this->whenLoaded(
                'creator',
                fn () => UserResource::make($this->creator)->resolve($request),
            ),
            'items' => $this->whenLoaded(
                'items',
                fn () => BillItemResource::collection($this->items)->resolve($request),
            ),
            'payments' => $this->whenLoaded(
                'payments',
                fn () => PaymentResource::collection($this->payments)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
