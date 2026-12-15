<?php

namespace App\Repositories\Contracts;

use App\DTOs\Doctor\DoctorSlotFilterDTO;
use App\Models\DoctorSlot;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface DoctorSlotRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, DoctorSlot>
     */
    public function paginate(DoctorSlotFilterDTO $filters, int $perPage = 20, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<DoctorSlot>
     */
    public function buildFilterQuery(DoctorSlotFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, DoctorSlot>
     */
    public function availableSlots(?int $doctorId = null): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorSlot;

    public function findByIdForUpdate(int|string $id): ?DoctorSlot;

    public function existsForDoctorStart(int $doctorId, string $startsAt): bool;

    public function hasAppointmentReferences(int $slotId): bool;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorSlot;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorSlot $slot, array $data): DoctorSlot;

    public function delete(DoctorSlot $slot): bool;
}
