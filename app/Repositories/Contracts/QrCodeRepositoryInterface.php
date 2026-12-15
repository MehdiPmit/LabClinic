<?php

namespace App\Repositories\Contracts;

use App\DTOs\QrCode\QrCodeFilterDTO;
use App\Models\QrCode;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface QrCodeRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, QrCode>
     */
    public function paginate(QrCodeFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<QrCode>
     */
    public function buildFilterQuery(QrCodeFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?QrCode;

    /**
     * @param  array<int, string>  $relations
     */
    public function findByTokenHash(string $tokenHash, array $relations = []): ?QrCode;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): QrCode;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(QrCode $qrCode, array $data): QrCode;

    public function delete(QrCode $qrCode): bool;
}
