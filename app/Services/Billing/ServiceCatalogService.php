<?php

namespace App\Services\Billing;

use App\DTOs\Billing\ServiceDTO;
use App\DTOs\Billing\ServiceFilterDTO;
use App\Models\Service;
use App\Repositories\Contracts\ServiceRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ServiceCatalogService
{
    public function __construct(
        protected ServiceRepositoryInterface $services,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Service>
     */
    public function paginate(ServiceFilterDTO $filters): LengthAwarePaginator
    {
        return $this->services->paginate($filters, $filters->perPage);
    }

    /**
     * @return Collection<int, Service>
     */
    public function listAll(): Collection
    {
        return $this->services->listAll();
    }

    public function create(ServiceDTO $dto): Service
    {
        return DB::transaction(fn (): Service => $this->services->create($dto->toArray()));
    }

    public function update(Service $service, ServiceDTO $dto): Service
    {
        return DB::transaction(fn (): Service => $this->services->update($service, $dto->toArray()));
    }

    public function delete(Service $service): bool
    {
        return DB::transaction(fn (): bool => $this->services->delete($service));
    }
}
