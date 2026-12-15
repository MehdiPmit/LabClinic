<?php

namespace App\Services\Billing;

use App\DTOs\Billing\RefundDTO;
use App\DTOs\Billing\RefundFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\BillStatus;
use App\Models\Bill;
use App\Models\Refund;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Repositories\Contracts\RefundRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RefundService
{
    public function __construct(
        protected RefundRepositoryInterface $refunds,
        protected PaymentRepositoryInterface $payments,
        protected BillRepositoryInterface $bills,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Refund>
     */
    public function paginate(RefundFilterDTO $filters): LengthAwarePaginator
    {
        return $this->refunds->paginate($filters, $filters->perPage, [
            'payment.bill.patient',
            'processor',
        ]);
    }

    public function create(RefundDTO $dto): Refund
    {
        return DB::transaction(function () use ($dto): Refund {
            $payment = $this->payments->findById($dto->paymentId, ['bill.items', 'bill.payments.refunds', 'refunds']);

            if ($payment === null) {
                throw ValidationException::withMessages([
                    'payment_id' => __('Payment not found.'),
                ]);
            }

            $alreadyRefunded = (float) $payment->refunds->sum(fn ($r): float => (float) $r->amount);
            $refundable = max(0.0, (float) $payment->amount - $alreadyRefunded);
            $amount = (float) $dto->amount;

            if ($amount > $refundable + 0.009) {
                throw ValidationException::withMessages([
                    'amount' => __('Refund amount exceeds the remaining refundable payment amount.'),
                ]);
            }

            $data = $dto->toArray();
            $data['processed_by'] = (int) auth()->id();

            $refund = $this->refunds->create($data);

            $bill = $this->bills->findById($payment->bill_id, ['items', 'payments.refunds']);
            if ($bill !== null && $bill->status !== BillStatus::CANCELLED) {
                $this->syncBillStatus($bill);
            }

            $this->audit->record(
                AuditEvent::REFUND_PROCESSED,
                $refund,
                [
                    'payment_id' => $payment->id,
                    'bill_id' => $payment->bill_id,
                    'amount' => $refund->amount,
                    'reason' => $refund->reason,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $refund->load(['payment.bill.patient', 'processor']);
        });
    }

    public function delete(Refund $refund): bool
    {
        return DB::transaction(fn (): bool => $this->refunds->delete($refund));
    }

    private function syncBillStatus(Bill $bill): void
    {
        $subtotal = (float) $bill->items->sum(
            fn ($item): float => (float) $item->quantity * (float) $item->unit_price,
        );
        $total = max(0.0, $subtotal - (float) $bill->discount);

        $paid = (float) $bill->payments->sum(fn ($p): float => (float) $p->amount);
        $refunded = (float) $bill->payments->sum(
            fn ($p): float => (float) $p->refunds->sum(fn ($r): float => (float) $r->amount),
        );
        $netPaid = max(0.0, $paid - $refunded);

        $status = match (true) {
            $netPaid <= 0.009 => BillStatus::ISSUED,
            $netPaid + 0.009 >= $total => BillStatus::PAID,
            default => BillStatus::PARTIAL,
        };

        $this->bills->update($bill, ['status' => $status->value]);
    }
}
