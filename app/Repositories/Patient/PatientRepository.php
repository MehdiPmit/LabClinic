<?php

namespace App\Repositories\Patient;

use App\DTOs\Patient\PatientFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Patient;
use App\Models\User;
use App\Repositories\Contracts\PatientRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PatientRepository implements PatientRepositoryInterface
{
    /**
     * Columns that list endpoints may sort by.
     *
     * @var list<string>
     */
    private const ORDERABLE = ['patient_no', 'name', 'phone', 'blood_group', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Patient>
     */
    public function paginate(PatientFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Patient>
     */
    public function buildFilterQuery(PatientFilterDTO $filters, array $relations = []): Builder
    {
        $query = Patient::query()
            ->with($relations)
            ->withCount(['appointments', 'bills'])
            ->withSum('payments', 'amount');

        $query = EloquentFilterHelper::applyFilters(
            $filters->search,
            ['patient_no', 'name', 'phone'],
            ['blood_group' => $filters->bloodGroup?->value],
            $query,
        );

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Patient>
     */
    public function listAll(): Collection
    {
        return Patient::query()
            ->withCount(['appointments', 'bills'])
            ->orderBy('name')
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Patient
    {
        return Patient::query()->with($relations)->find($id);
    }

    public function findByPhone(string $phone): ?Patient
    {
        $normalized = trim($phone);

        if ($normalized === '') {
            return null;
        }

        return Patient::query()->where('phone', $normalized)->first();
    }

    /**
     * @return Collection<int, Patient>
     */
    public function findPotentialMatches(string $phone, string $name, ?int $excludeId = null, int $limit = 10): Collection
    {
        $normalizedPhone = trim($phone);
        $normalizedName = mb_strtolower(trim($name));

        if ($normalizedPhone === '' && $normalizedName === '') {
            return new Collection;
        }

        $query = Patient::query();

        if ($excludeId !== null) {
            $query->where('id', '!=', $excludeId);
        }

        $query->where(function (Builder $nested) use ($normalizedPhone, $normalizedName): void {
            if ($normalizedPhone !== '') {
                $nested->orWhere('phone', $normalizedPhone);

                if (mb_strlen($normalizedPhone) >= 4) {
                    $nested->orWhere('phone', 'like', '%'.$normalizedPhone.'%');
                }
            }

            if ($normalizedName !== '') {
                $nested->orWhereRaw('LOWER(name) LIKE ?', ['%'.$normalizedName.'%']);
            }
        });

        return $query->orderBy('name')->limit($limit)->get();
    }

    /**
     * @return Collection<int, User>
     */
    public function linkableUsers(): Collection
    {
        return User::query()->orderBy('name')->get();
    }

    /**
     * @return array{total_patients: int, today_registered: int, this_month: int, with_consultations: int}
     */
    public function deskStats(): array
    {
        $now = now();

        return [
            'total_patients' => Patient::query()->count(),
            'today_registered' => Patient::query()->whereDate('created_at', $now->toDateString())->count(),
            'this_month' => Patient::query()
                ->whereBetween('created_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])
                ->count(),
            'with_consultations' => Patient::query()
                ->whereHas('appointments', fn (Builder $query): Builder => $query->whereHas('consultation'))
                ->count(),
        ];
    }

    public function nextPatientNumber(): string
    {
        $nextSequence = ((int) Patient::query()->max('id')) + 1;

        do {
            $candidate = 'PAT-'.str_pad((string) $nextSequence, 6, '0', STR_PAD_LEFT);
            $exists = Patient::query()->where('patient_no', $candidate)->exists();
            $nextSequence++;
        } while ($exists);

        return $candidate;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Patient
    {
        return Patient::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Patient $patient, array $data): Patient
    {
        $patient->update($data);

        return $patient->refresh();
    }

    public function delete(Patient $patient): bool
    {
        return (bool) $patient->delete();
    }
}
