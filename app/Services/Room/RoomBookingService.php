<?php

namespace App\Services\Room;

use App\DTOs\Room\DischargeRoomBookingDTO;
use App\DTOs\Room\RoomBookingDTO;
use App\DTOs\Room\RoomBookingFilterDTO;
use App\DTOs\Room\RoomBookingMedicationDTO;
use App\DTOs\Room\RoomBookingServiceItemDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\BillStatus;
use App\Enums\PaymentMethod;
use App\Enums\RoomBookingStatus;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\RoomBooking;
use App\Models\RoomBookingMedication;
use App\Models\RoomBookingServiceItem;
use App\Repositories\Contracts\BedRepositoryInterface;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Repositories\Contracts\RoomBlockRepositoryInterface;
use App\Repositories\Contracts\RoomBookingRepositoryInterface;
use App\Repositories\Contracts\RoomRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RoomBookingService
{
    /** @var array<int, string> */
    private const WORKSPACE_RELATIONS = [
        'patient',
        'room.roomType',
        'bed',
        'doctor.user',
        'doctor.department',
        'medications',
        'services',
        'reports',
        'billItems.bill',
        'creator',
    ];

    public function __construct(
        protected RoomBookingRepositoryInterface $bookings,
        protected RoomBlockRepositoryInterface $blocks,
        protected RoomRepositoryInterface $rooms,
        protected BedRepositoryInterface $beds,
        protected BillRepositoryInterface $bills,
        protected PaymentRepositoryInterface $payments,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, RoomBooking>
     */
    public function paginate(RoomBookingFilterDTO $filters): LengthAwarePaginator
    {
        return $this->bookings->paginate($filters, $filters->perPage, self::WORKSPACE_RELATIONS);
    }

    /**
     * @return Collection<int, RoomBooking>
     */
    public function listForSelect(): Collection
    {
        return $this->bookings->listForSelect();
    }

    public function create(RoomBookingDTO $dto): RoomBooking
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Booking end time must be after start time.'),
            ]);
        }

        return DB::transaction(function () use ($dto): RoomBooking {
            $this->assertAvailable($dto->roomId, $dto->bedId, $dto->startsAt, $dto->endsAt);

            $data = $dto->toArray();
            $data['created_by'] = (int) auth()->id();
            $data['daily_charge'] ??= $this->resolveDailyCharge($dto->roomId, $dto->bedId);

            if ($dto->status === RoomBookingStatus::CHECKED_IN) {
                $data['checked_in_at'] = now();
            }

            $booking = $this->bookings->create($data);

            $this->audit->record(
                AuditEvent::ROOM_BOOKING_STATUS_CHANGED,
                $booking,
                ['to' => $booking->status->value, 'room_id' => $booking->room_id, 'bed_id' => $booking->bed_id],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $booking->load(self::WORKSPACE_RELATIONS);
        });
    }

    public function update(RoomBooking $booking, RoomBookingDTO $dto): RoomBooking
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Booking end time must be after start time.'),
            ]);
        }

        return DB::transaction(function () use ($booking, $dto): RoomBooking {
            if ($dto->status->isActive()) {
                $this->assertAvailable($dto->roomId, $dto->bedId, $dto->startsAt, $dto->endsAt, $booking->id);
            }

            $previousStatus = $booking->status;
            $data = $dto->toArray();
            $data['daily_charge'] ??= $booking->daily_charge;

            if ($dto->status === RoomBookingStatus::CHECKED_IN && $booking->checked_in_at === null) {
                $data['checked_in_at'] = now();
            }

            if ($dto->status === RoomBookingStatus::CHECKED_OUT && $booking->checked_out_at === null) {
                $data['checked_out_at'] = now();
            }

            $updated = $this->bookings->update($booking, $data);

            if ($previousStatus !== $updated->status) {
                $this->audit->record(
                    AuditEvent::ROOM_BOOKING_STATUS_CHANGED,
                    $updated,
                    ['from' => $previousStatus->value, 'to' => $updated->status->value],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(self::WORKSPACE_RELATIONS);
        });
    }

    public function delete(RoomBooking $booking): bool
    {
        $booking->loadMissing('billItems.bill');

        if ($booking->billItems->isNotEmpty()) {
            throw ValidationException::withMessages([
                'booking' => __('Cannot delete a room booking that has already been billed.'),
            ]);
        }

        return DB::transaction(fn (): bool => $this->bookings->delete($booking));
    }

    public function addMedication(RoomBooking $booking, RoomBookingMedicationDTO $dto): RoomBookingMedication
    {
        return DB::transaction(fn (): RoomBookingMedication => $this->bookings->addMedication($booking, [
            ...$dto->toArray(),
            'created_by' => (int) auth()->id(),
        ]));
    }

    public function removeMedication(RoomBooking $booking, RoomBookingMedication $medication): bool
    {
        if ($medication->room_booking_id !== $booking->id) {
            throw ValidationException::withMessages([
                'medication' => __('Medication does not belong to this room booking.'),
            ]);
        }

        return DB::transaction(fn (): bool => $this->bookings->deleteMedication($medication));
    }

    public function addServiceItem(RoomBooking $booking, RoomBookingServiceItemDTO $dto): RoomBookingServiceItem
    {
        return DB::transaction(fn (): RoomBookingServiceItem => $this->bookings->addServiceItem($booking, [
            ...$dto->toArray(),
            'created_by' => (int) auth()->id(),
        ]));
    }

    public function removeServiceItem(RoomBooking $booking, RoomBookingServiceItem $serviceItem): bool
    {
        if ($serviceItem->room_booking_id !== $booking->id) {
            throw ValidationException::withMessages([
                'service' => __('Service does not belong to this room booking.'),
            ]);
        }

        return DB::transaction(fn (): bool => $this->bookings->deleteServiceItem($serviceItem));
    }

    /**
     * @return array{booking: RoomBooking, bill: Bill}
     */
    public function discharge(RoomBooking $booking, DischargeRoomBookingDTO $dto): array
    {
        return DB::transaction(function () use ($booking, $dto): array {
            $booking->loadMissing(['room', 'medications', 'services', 'billItems.bill']);

            if ($booking->status === RoomBookingStatus::CANCELLED) {
                throw ValidationException::withMessages([
                    'status' => __('Cancelled bookings cannot be discharged.'),
                ]);
            }

            if ($this->hasActiveBill($booking)) {
                throw ValidationException::withMessages([
                    'status' => __('This room booking has already been billed and discharged.'),
                ]);
            }

            /** @var string $timezone */
            $timezone = config('app.timezone', 'UTC');
            $checkedInAt = $booking->checked_in_at ?? $booking->starts_at;
            $checkedOutAt = $dto->checkedOutAt !== null
                ? Carbon::parse($dto->checkedOutAt)->timezone($timezone)
                : now();

            $minutes = max(1, (int) $checkedInAt->diffInMinutes($checkedOutAt, false));
            $days = max(1, (int) ceil($minutes / 1440));
            $dailyRate = (float) $booking->daily_charge;

            $items = [
                [
                    'room_booking_id' => $booking->id,
                    'description' => __('Room :room (:days day(s) @ :rate/day)', [
                        'room' => $booking->room->room_no,
                        'days' => $days,
                        'rate' => number_format($dailyRate, 2, '.', ''),
                    ]),
                    'quantity' => $days,
                    'unit_price' => number_format($dailyRate, 2, '.', ''),
                ],
            ];

            $subtotal = round($days * $dailyRate, 2);

            foreach ($booking->medications as $med) {
                $qty = (float) $med->quantity;
                $unit = (float) $med->unit_price;
                $subtotal += round($qty * $unit, 2);

                $items[] = [
                    'room_booking_id' => $booking->id,
                    'description' => __('Medicine: :name', ['name' => $med->medicine_name]),
                    'quantity' => number_format($qty, 3, '.', ''),
                    'unit_price' => number_format($unit, 2, '.', ''),
                ];
            }

            foreach ($booking->services as $srv) {
                $qty = (float) $srv->quantity;
                $unit = (float) $srv->unit_price;
                $subtotal += round($qty * $unit, 2);

                $items[] = [
                    'room_booking_id' => $booking->id,
                    'service_id' => $srv->service_id,
                    'description' => __('Service: :name', ['name' => $srv->service_name]),
                    'quantity' => number_format($qty, 3, '.', ''),
                    'unit_price' => number_format($unit, 2, '.', ''),
                ];
            }

            if ($dto->doctorFee > 0) {
                $subtotal += round($dto->doctorFee, 2);
                $items[] = [
                    'room_booking_id' => $booking->id,
                    'description' => __('Attending Doctor / Consultation Fee'),
                    'quantity' => 1,
                    'unit_price' => number_format($dto->doctorFee, 2, '.', ''),
                ];
            }

            $discount = min($subtotal, max(0.0, round($dto->discount, 2)));
            $netPayable = max(0.0, round($subtotal - $discount, 2));
            $paidAmount = $dto->collectPayment ? min($netPayable, max(0.0, round($dto->paymentAmount, 2))) : 0.0;

            $billStatus = match (true) {
                $netPayable <= 0.0, $paidAmount >= $netPayable => BillStatus::PAID,
                $paidAmount > 0.0 => BillStatus::PARTIAL,
                default => BillStatus::ISSUED,
            };

            $bill = $this->bills->create([
                'patient_id' => $booking->patient_id,
                'bill_no' => $this->bills->nextBillNumber(),
                'status' => $billStatus->value,
                'issued_at' => now(),
                'discount' => number_format($discount, 2, '.', ''),
                'created_by' => (int) auth()->id(),
            ]);

            $this->bills->createItems($bill, $items);

            if ($paidAmount > 0.0) {
                $payment = $this->payments->create([
                    'bill_id' => $bill->id,
                    'receipt_no' => $this->payments->nextReceiptNumber(),
                    'amount' => number_format($paidAmount, 2, '.', ''),
                    'method' => ($dto->paymentMethod ?? PaymentMethod::CASH)->value,
                    'paid_at' => now(),
                    'reference' => $dto->paymentReference,
                    'received_by' => (int) auth()->id(),
                ]);

                $this->audit->record(
                    AuditEvent::PAYMENT_RECEIVED,
                    $payment,
                    ['bill_no' => $bill->bill_no, 'room_booking_id' => $booking->id, 'amount' => $paidAmount],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            $previousStatus = $booking->status;
            $discharged = $this->bookings->update($booking, [
                'status' => RoomBookingStatus::CHECKED_OUT->value,
                'checked_in_at' => $booking->checked_in_at ?? $checkedInAt,
                'checked_out_at' => $checkedOutAt,
            ]);

            if ($previousStatus !== RoomBookingStatus::CHECKED_OUT) {
                $this->audit->record(
                    AuditEvent::ROOM_BOOKING_STATUS_CHANGED,
                    $discharged,
                    ['from' => $previousStatus->value, 'to' => RoomBookingStatus::CHECKED_OUT->value],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return [
                'booking' => $discharged->load(self::WORKSPACE_RELATIONS),
                'bill' => $bill->load(['patient', 'items', 'payments']),
            ];
        });
    }

    private function hasActiveBill(RoomBooking $booking): bool
    {
        return $booking->billItems->contains(
            fn (BillItem $item): bool => $item->bill->status !== BillStatus::CANCELLED,
        );
    }

    private function assertAvailable(
        int $roomId,
        ?int $bedId,
        string $startsAt,
        string $endsAt,
        ?int $excludeId = null,
    ): void {
        if ($bedId !== null) {
            $bed = $this->beds->findById($bedId);
            if ($bed === null || $bed->room_id !== $roomId) {
                throw ValidationException::withMessages([
                    'bed_id' => __('Selected bed does not belong to this room.'),
                ]);
            }
        }

        if ($this->blocks->hasOverlappingBlock($roomId, $bedId, $startsAt, $endsAt)) {
            throw ValidationException::withMessages([
                'starts_at' => __('The selected room or bed is blocked during this period.'),
            ]);
        }

        if ($this->bookings->hasOverlappingBooking($roomId, $bedId, $startsAt, $endsAt, $excludeId)) {
            throw ValidationException::withMessages([
                'starts_at' => __('The selected room or bed already has an active booking in this window.'),
            ]);
        }
    }

    private function resolveDailyCharge(int $roomId, ?int $bedId): string
    {
        if ($bedId !== null) {
            $bed = $this->beds->findById($bedId);
            if ($bed !== null) {
                return $bed->daily_charge;
            }
        }

        $room = $this->rooms->findById($roomId);

        return $room !== null ? $room->daily_charge : '0.00';
    }
}
