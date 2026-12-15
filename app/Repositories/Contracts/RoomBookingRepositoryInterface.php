<?php

namespace App\Repositories\Contracts;

use App\DTOs\Room\RoomBookingFilterDTO;
use App\Models\RoomBooking;
use App\Models\RoomBookingMedication;
use App\Models\RoomBookingServiceItem;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface RoomBookingRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomBooking>
     */
    public function paginate(RoomBookingFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomBooking>
     */
    public function buildFilterQuery(RoomBookingFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, RoomBooking>
     */
    public function listForSelect(): Collection;

    public function hasOverlappingBooking(
        int $roomId,
        ?int $bedId,
        string $startsAt,
        string $endsAt,
        ?int $excludeId = null,
    ): bool;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomBooking;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomBooking;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomBooking $booking, array $data): RoomBooking;

    public function delete(RoomBooking $booking): bool;

    /**
     * @param  array<string, mixed>  $data
     */
    public function addMedication(RoomBooking $booking, array $data): RoomBookingMedication;

    public function deleteMedication(RoomBookingMedication $medication): bool;

    /**
     * @param  array<string, mixed>  $data
     */
    public function addServiceItem(RoomBooking $booking, array $data): RoomBookingServiceItem;

    public function deleteServiceItem(RoomBookingServiceItem $serviceItem): bool;
}
