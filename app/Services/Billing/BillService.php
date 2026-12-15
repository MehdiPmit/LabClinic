<?php

namespace App\Services\Billing;

use App\DTOs\Billing\BillDTO;
use App\DTOs\Billing\BillFilterDTO;
use App\DTOs\Billing\BillItemDTO;
use App\DTOs\Billing\PosBillDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\BillStatus;
use App\Models\Bill;
use App\Models\BillItem;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\PatientRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BillService
{
    public function __construct(
        protected BillRepositoryInterface $bills,
        protected PatientRepositoryInterface $patients,
        protected PaymentRepositoryInterface $payments,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Bill>
     */
    public function paginate(BillFilterDTO $filters): LengthAwarePaginator
    {
        return $this->bills->paginate($filters, $filters->perPage, [
            'patient',
            'creator',
            'items.service',
            'payments.refunds',
            'payments.receiver',
        ]);
    }

    /**
     * @return LengthAwarePaginator<int, BillItem>
     */
    public function paginateSales(string $type = 'all', ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        return $this->bills->paginateSales($type, $search, $perPage);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateSaleItem(BillItem $item, array $data): BillItem
    {
        return DB::transaction(function () use ($item, $data): BillItem {
            $updated = $this->bills->updateItem($item, [
                'description' => trim((string) $data['description']),
                'quantity' => number_format((float) $data['quantity'], 3, '.', ''),
                'unit_price' => number_format((float) $data['unit_price'], 2, '.', ''),
            ]);

            $this->recalculateBillStatus($updated->bill);

            return $updated;
        });
    }

    public function deleteSaleItem(BillItem $item): bool
    {
        return DB::transaction(function () use ($item): bool {
            $bill = $item->bill;

            if ($this->bills->countItems($bill) <= 1) {
                throw ValidationException::withMessages([
                    'sale' => __('Cannot delete the only item on a bill. Delete or cancel the bill instead.'),
                ]);
            }

            $deleted = $this->bills->deleteItem($item);
            $this->recalculateBillStatus($bill);

            return $deleted;
        });
    }

    private function recalculateBillStatus(Bill $bill): void
    {
        $bill->load(['items', 'payments.refunds']);

        if ($bill->status === BillStatus::CANCELLED) {
            return;
        }

        $subtotal = 0.0;
        foreach ($bill->items as $line) {
            $subtotal += round((float) $line->quantity * (float) $line->unit_price, 2);
        }

        $netPayable = max(0.0, round($subtotal - (float) $bill->discount, 2));
        $netPaid = 0.0;
        foreach ($bill->payments as $payment) {
            $refunded = (float) $payment->refunds->sum('amount');
            $netPaid += max(0.0, (float) $payment->amount - $refunded);
        }

        $targetStatus = match (true) {
            $netPayable <= 0.0, $netPaid >= $netPayable => BillStatus::PAID,
            $netPaid > 0.0 => BillStatus::PARTIAL,
            default => BillStatus::ISSUED,
        };

        if ($bill->status !== $targetStatus) {
            $this->bills->update($bill, ['status' => $targetStatus->value]);
        }
    }

    /**
     * @return Collection<int, Bill>
     */
    public function listForSelect(): Collection
    {
        return $this->bills->listForSelect();
    }

    /**
     * @return Collection<int, Bill>
     */
    public function recentBills(int $limit = 12): Collection
    {
        return $this->bills->recentBills($limit);
    }

    /**
     * @return array{today_billed: float, today_collected: float, outstanding_due: float}
     */
    public function deskSummary(): array
    {
        return $this->bills->deskSummary();
    }

    public function nextPatientNumber(): string
    {
        return $this->patients->nextPatientNumber();
    }

    public function posStore(PosBillDTO $dto): Bill
    {
        return DB::transaction(function () use ($dto): Bill {
            $actorId = (int) auth()->id();
            $patient = null;

            if ($dto->patientId !== null) {
                $patient = $this->patients->findById($dto->patientId);
            } elseif ($dto->patientPhone !== null) {
                $patient = $this->patients->findByPhone($dto->patientPhone);
            }

            if ($patient === null) {
                if ($dto->patientName === null || $dto->patientPhone === null) {
                    throw ValidationException::withMessages([
                        'patient_name' => __('Patient name and phone are required for a new patient.'),
                    ]);
                }

                $patient = $this->patients->create([
                    'patient_no' => $this->patients->nextPatientNumber(),
                    'name' => $dto->patientName,
                    'phone' => $dto->patientPhone,
                    'reported_age' => $dto->patientAge,
                    'created_by' => $actorId,
                ]);
            }

            $subtotal = round(
                array_reduce(
                    $dto->items,
                    fn (float $carry, BillItemDTO $item): float => $carry + ((float) $item->quantity * (float) $item->unitPrice),
                    0.0,
                ),
                2,
            );

            $discountAmount = match ($dto->discountType) {
                'fixed' => min($subtotal, max(0.0, round($dto->discountValue, 2))),
                'percent' => min($subtotal, max(0.0, round($subtotal * min(100.0, $dto->discountValue) / 100.0, 2))),
                default => 0.0,
            };

            $netTotal = max(0.0, round($subtotal - $discountAmount, 2));
            $paidTotal = $dto->collectPayment
                ? round(
                    array_reduce(
                        $dto->payments,
                        fn (float $carry, array $entry): float => $carry + $entry['amount'],
                        0.0,
                    ),
                    2,
                )
                : 0.0;

            if ($paidTotal > $netTotal + 0.009) {
                throw ValidationException::withMessages([
                    'payments' => __('Collected payments exceed the bill net total.'),
                ]);
            }

            $status = $dto->collectPayment
                ? ($paidTotal >= $netTotal - 0.009
                    ? BillStatus::PAID
                    : ($paidTotal > 0 ? BillStatus::PARTIAL : BillStatus::ISSUED))
                : BillStatus::ISSUED;

            $bill = $this->bills->create([
                'patient_id' => $patient->id,
                'bill_no' => $this->bills->nextBillNumber(),
                'status' => $status->value,
                'issued_at' => now(),
                'discount' => number_format($discountAmount, 2, '.', ''),
                'created_by' => $actorId,
            ]);

            $this->bills->createItems(
                $bill,
                array_map(fn (BillItemDTO $item): array => $item->toArray(), $dto->items),
            );

            if ($dto->collectPayment) {
                foreach ($dto->payments as $split) {
                    $payment = $this->payments->create([
                        'bill_id' => $bill->id,
                        'receipt_no' => $this->payments->nextReceiptNumber(),
                        'amount' => number_format($split['amount'], 2, '.', ''),
                        'method' => $split['method']->value,
                        'reference' => $split['reference'],
                        'paid_at' => now(),
                        'received_by' => $actorId,
                    ]);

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
                }
            }

            return $bill->load([
                'patient',
                'creator',
                'items.service',
                'payments.refunds',
                'payments.receiver',
            ]);
        });
    }

    public function create(BillDTO $dto): Bill
    {
        return DB::transaction(function () use ($dto): Bill {
            $data = $dto->toArray();
            $data['bill_no'] ??= $this->bills->nextBillNumber();
            $data['created_by'] = (int) auth()->id();

            $bill = $this->bills->create($data);
            $this->bills->createItems(
                $bill,
                array_map(fn (BillItemDTO $item): array => $item->toArray(), $dto->items),
            );

            return $bill->load(['patient', 'creator', 'items.service', 'payments.refunds', 'payments.receiver']);
        });
    }

    public function update(Bill $bill, BillDTO $dto): Bill
    {
        return DB::transaction(function () use ($bill, $dto): Bill {
            $data = $dto->toArray();
            if (! array_key_exists('bill_no', $data)) {
                $data['bill_no'] = $bill->bill_no;
            }

            $updated = $this->bills->update($bill, $data);

            $this->bills->deleteItems($updated);
            $this->bills->createItems(
                $updated,
                array_map(fn (BillItemDTO $item): array => $item->toArray(), $dto->items),
            );

            if ($updated->status === BillStatus::CANCELLED && $bill->status !== BillStatus::CANCELLED) {
                $this->audit->record(
                    AuditEvent::BILL_CANCELLED,
                    $updated,
                    ['bill_no' => $updated->bill_no, 'reason' => $updated->cancel_reason],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['patient', 'creator', 'items.service', 'payments.refunds', 'payments.receiver']);
        });
    }

    public function cancel(Bill $bill, string $reason): Bill
    {
        return DB::transaction(function () use ($bill, $reason): Bill {
            $updated = $this->bills->update($bill, [
                'status' => BillStatus::CANCELLED->value,
                'cancel_reason' => $reason,
            ]);

            $this->audit->record(
                AuditEvent::BILL_CANCELLED,
                $updated,
                ['bill_no' => $updated->bill_no, 'reason' => $reason],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'creator', 'items.service', 'payments.refunds', 'payments.receiver']);
        });
    }

    public function delete(Bill $bill): bool
    {
        return DB::transaction(function () use ($bill): bool {
            $this->bills->deleteItems($bill);

            return $this->bills->delete($bill);
        });
    }
}
