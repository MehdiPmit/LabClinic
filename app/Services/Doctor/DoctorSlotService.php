<?php

namespace App\Services\Doctor;

use App\DTOs\Doctor\DoctorSlotDTO;
use App\DTOs\Doctor\DoctorSlotFilterDTO;
use App\DTOs\Doctor\GenerateDoctorSlotsDTO;
use App\Enums\DoctorSlotStatus;
use App\Models\DoctorSlot;
use App\Repositories\Contracts\DoctorLeaveRepositoryInterface;
use App\Repositories\Contracts\DoctorScheduleRepositoryInterface;
use App\Repositories\Contracts\DoctorSlotRepositoryInterface;
use DomainException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DoctorSlotService
{
    public function __construct(
        protected DoctorSlotRepositoryInterface $slots,
        protected DoctorScheduleRepositoryInterface $schedules,
        protected DoctorLeaveRepositoryInterface $leaves,
    ) {}

    /**
     * @return LengthAwarePaginator<int, DoctorSlot>
     */
    public function paginate(DoctorSlotFilterDTO $filters): LengthAwarePaginator
    {
        return $this->slots->paginate($filters, $filters->perPage, ['doctor.user', 'doctor.department']);
    }

    /**
     * @return Collection<int, DoctorSlot>
     */
    public function availableSlots(?int $doctorId = null): Collection
    {
        return $this->slots->availableSlots($doctorId);
    }

    public function create(DoctorSlotDTO $dto): DoctorSlot
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Slot end time must be after start time.'),
            ]);
        }

        return DB::transaction(function () use ($dto): DoctorSlot {
            $normalizedStart = Carbon::parse($dto->startsAt)->format('Y-m-d H:i:s');

            if ($this->slots->existsForDoctorStart($dto->doctorId, $normalizedStart)) {
                throw ValidationException::withMessages([
                    'starts_at' => __('A slot already exists at that time for this doctor.'),
                ]);
            }

            return $this->slots->create($dto->toArray())->load(['doctor.user']);
        });
    }

    public function update(DoctorSlot $slot, DoctorSlotDTO $dto): DoctorSlot
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Slot end time must be after start time.'),
            ]);
        }

        return DB::transaction(
            fn (): DoctorSlot => $this->slots->update($slot, $dto->toArray())->load(['doctor.user']),
        );
    }

    /**
     * Generate slots from weekly doctor schedules while skipping leaves and duplicates.
     */
    public function generateFromSchedules(GenerateDoctorSlotsDTO $dto): int
    {
        $from = Carbon::parse($dto->fromDate)->startOfDay();
        $to = Carbon::parse($dto->toDate)->endOfDay();

        if ($to->lt($from)) {
            throw ValidationException::withMessages([
                'to_date' => __('End date must be on or after start date.'),
            ]);
        }

        return DB::transaction(function () use ($dto, $from, $to): int {
            $schedules = $this->schedules->listByDoctor($dto->doctorId);
            $leaves = $this->leaves->overlappingForDoctor(
                $dto->doctorId,
                $from->toDateTimeString(),
                $to->toDateTimeString(),
            );

            $created = 0;
            $cursor = $from->copy();

            while ($cursor->lte($to)) {
                $dayOfWeek = $cursor->dayOfWeek;

                foreach ($schedules as $schedule) {
                    if ($schedule->weekday !== $dayOfWeek || $schedule->slot_minutes < 1) {
                        continue;
                    }

                    $windowStart = Carbon::parse($cursor->toDateString().' '.$schedule->start_time);
                    $windowEnd = Carbon::parse($cursor->toDateString().' '.$schedule->end_time);
                    $slotStart = $windowStart->copy();

                    while ($slotStart->copy()->addMinutes($schedule->slot_minutes)->lte($windowEnd)) {
                        $slotEnd = $slotStart->copy()->addMinutes($schedule->slot_minutes);
                        $startStr = $slotStart->toDateTimeString();
                        $endStr = $slotEnd->toDateTimeString();

                        $onLeave = $leaves->contains(
                            fn ($leave): bool => $leave->starts_at->lt($slotEnd) && $leave->ends_at->gt($slotStart),
                        );

                        if (! $onLeave && ! $this->slots->existsForDoctorStart($dto->doctorId, $startStr)) {
                            $this->slots->create([
                                'doctor_id' => $dto->doctorId,
                                'starts_at' => $startStr,
                                'ends_at' => $endStr,
                                'status' => DoctorSlotStatus::AVAILABLE->value,
                            ]);
                            $created++;
                        }

                        $slotStart = $slotEnd;
                    }
                }

                $cursor->addDay();
            }

            return $created;
        });
    }

    public function delete(DoctorSlot $slot): bool
    {
        return DB::transaction(function () use ($slot): bool {
            if ($slot->status === DoctorSlotStatus::BOOKED || $this->slots->hasAppointmentReferences($slot->id)) {
                throw new DomainException(
                    __('This slot is linked to an appointment or booking history and cannot be deleted. Set its status to Blocked instead.'),
                );
            }

            return $this->slots->delete($slot);
        });
    }
}
