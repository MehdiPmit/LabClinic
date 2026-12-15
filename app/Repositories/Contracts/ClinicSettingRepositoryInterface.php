<?php

namespace App\Repositories\Contracts;

use App\Models\ClinicSetting;

interface ClinicSettingRepositoryInterface
{
    public function current(): ?ClinicSetting;

    /**
     * @param  array<string, mixed>  $data
     */
    public function upsertCurrent(array $data): ClinicSetting;
}
