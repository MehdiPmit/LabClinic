<?php

namespace App\Repositories\Room;

use App\DTOs\Room\RoomBookingFilterDTO;
use App\Enums\RoomBookingStatus;
use App\Helpers\EloquentFilterHelper;
use App\Models\RoomBooking;
use App\Models\RoomBookingMedication;
use App\Models\RoomBookingServiceItem;
use App\Repositories\Contracts\RoomBookingRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class RoomBookingRepository implements RoomBookingRepositoryInterface
{
    private const ORDERABLE = ['starts_at', 'ends_at', 'daily_charge', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomBooking>
     */
    public function paginate(RoomBookingFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomBooking>
     */
    public function buildFilterQuery(RoomBookingFilterDTO $filters, array $relations = []): Builder
    {
        $query = RoomBooking::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                $nested->whereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                })->orWhereHas('room', function (Builder $roomQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $roomQuery, ['room_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'room_id' => $filters->roomId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'starts_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, RoomBooking>
     */
    public function listForSelect(): Collection
    {
        return RoomBooking::query()
            ->with(['patient', 'room', 'bed'])
            ->orderByDesc('starts_at')
            ->limit(200)
            ->get();
    }

    public function hasOverlappingBooking(
        int $roomId,
        ?int $bedId,
        string $startsAt,
        string $endsAt,
        ?int $excludeId = null,
    ): bool {
        $query = RoomBooking::query()
            ->where('room_id', $roomId)
            ->whereIn('status', [
                RoomBookingStatus::RESERVED->value,
                RoomBookingStatus::CHECKED_IN->value,
            ])
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt);

        if ($excludeId !== null) {
            $query->where('id', '!=', $excludeId);
        }

        if ($bedId !== null) {
            $query->where(function (Builder $nested) use ($bedId): void {
                $nested->whereNull('bed_id')->orWhere('bed_id', $bedId);
            });
        }

        return $query->exists();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomBooking
    {
        return RoomBooking::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomBooking
    {
        return RoomBooking::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomBooking $booking, array $data): RoomBooking
    {
        $booking->update($data);

        return $booking->refresh();
    }

    public function delete(RoomBooking $booking): bool
    {
        return (bool) $booking->delete();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function addMedication(RoomBooking $booking, array $data): RoomBookingMedication
    {
        return $booking->medications()->create($data);
    }

    public function deleteMedication(RoomBookingMedication $medication): bool
    {
        return (bool) $medication->delete();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function addServiceItem(RoomBooking $booking, array $data): RoomBookingServiceItem
    {
        return $booking->services()->create($data);
    }

    public function deleteServiceItem(RoomBookingServiceItem $serviceItem): bool
    {
        return (bool) $serviceItem->delete();
    }
}
