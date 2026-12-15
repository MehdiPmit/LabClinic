<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\FollowUpDTO;
use App\DTOs\Clinical\FollowUpFilterDTO;
use App\Models\FollowUp;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class FollowUpService
{
    public function __construct(
        protected FollowUpRepositoryInterface $followUps,
    ) {}

    /**
     * @return LengthAwarePaginator<int, FollowUp>
     */
    public function paginate(FollowUpFilterDTO $filters): LengthAwarePaginator
    {
        return $this->followUps->paginate($filters, $filters->perPage, [
            'consultation.appointment.patient',
            'consultation.appointment.doctor.user',
        ]);
    }

    /**
     * @return Collection<int, FollowUp>
     */
    public function listForSelect(): Collection
    {
        return $this->followUps->listForSelect();
    }

    public function create(FollowUpDTO $dto): FollowUp
    {
        return DB::transaction(
            fn (): FollowUp => $this->followUps->create($dto->toArray())->load([
                'consultation.appointment.patient',
                'consultation.appointment.doctor.user',
            ]),
        );
    }

    public function update(FollowUp $followUp, FollowUpDTO $dto): FollowUp
    {
        return DB::transaction(
            fn (): FollowUp => $this->followUps->update($followUp, $dto->toArray())->load([
                'consultation.appointment.patient',
                'consultation.appointment.doctor.user',
            ]),
        );
    }

    public function delete(FollowUp $followUp): bool
    {
        return DB::transaction(fn (): bool => $this->followUps->delete($followUp));
    }
}
