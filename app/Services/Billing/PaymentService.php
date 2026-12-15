<?php

namespace App\Services\Billing;

use App\DTOs\Billing\PaymentDTO;
use App\DTOs\Billing\PaymentFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\BillStatus;
use App\Models\Bill;
use App\Models\Payment;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function __construct(
        protected PaymentRepositoryInterface $payments,
        protected BillRepositoryInterface $bills,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Payment>
     */
    public function paginate(PaymentFilterDTO $filters): LengthAwarePaginator
    {
        return $this->payments->paginate($filters, $filters->perPage, [
            'bill.patient',
            'bill.items.service',
            'bill.payments.refunds',
            'bill.creator',
            'receiver',
            'refunds.processor',
        ]);
    }

    /**
     * @return Collection<int, Payment>
     */
    public function listForSelect(): Collection
    {
        return $this->payments->listForSelect();
    }

    /**
     * @return array{total_collected: float, total_refunded: float, net_collected: float, today_collected: float}
     */
    public function deskSummary(): array
    {
        return $this->payments->deskSummary();
    }

    public function create(PaymentDTO $dto): Payment
    {
        return DB::transaction(function () use ($dto): Payment {
            $bill = $this->bills->findById($dto->billId, ['items', 'payments.refunds']);

            if ($bill === null) {
                throw ValidationException::withMessages([
                    'bill_id' => __('Bill not found.'),
                ]);
            }

            if ($bill->status === BillStatus::CANCELLED) {
                throw ValidationException::withMessages([
                    'bill_id' => __('Cannot record payment on a cancelled bill.'),
                ]);
            }

            $balanceDue = $this->computeBillBalance($bill);
            $amount = (float) $dto->amount;

            if ($amount > $balanceDue + 0.009) {
                throw ValidationException::withMessages([
                    'amount' => __('Payment amount exceeds the remaining bill balance.'),
                ]);
            }

            $data = $dto->toArray();
            $data['receipt_no'] ??= $this->payments->nextReceiptNumber();
            $data['received_by'] = (int) auth()->id();

            $payment = $this->payments->create($data);

            $remaining = $balanceDue - $amount;
            $newStatus = $remaining <= 0.009 ? BillStatus::PAID : BillStatus::PARTIAL;
            $this->bills->update($bill, ['status' => $newStatus->value]);

            $this->audit->record(
                AuditEvent::PAYMENT_RECEIVED,
                $payment,
                [
                    'bill_id' => $bill->id,
                    'receipt_no' => $payment->receipt_no,
                    'amount' => $payment->amount,
                    'method' => $payment->method->value,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $payment->load(['bill.patient', 'bill.items', 'bill.payments.refunds', 'receiver', 'refunds']);
        });
    }

    public function delete(Payment $payment): bool
    {
        return DB::transaction(fn (): bool => $this->payments->delete($payment));
    }

    private function computeBillBalance(Bill $bill): float
    {
        $subtotal = (float) $bill->items->sum(
            fn ($item): float => (float) $item->quantity * (float) $item->unit_price,
        );
        $total = max(0.0, $subtotal - (float) $bill->discount);

        $paid = (float) $bill->payments->sum(fn ($p): float => (float) $p->amount);
        $refunded = (float) $bill->payments->sum(
            fn ($p): float => (float) $p->refunds->sum(fn ($r): float => (float) $r->amount),
        );

        return max(0.0, $total - ($paid - $refunded));
    }
}
