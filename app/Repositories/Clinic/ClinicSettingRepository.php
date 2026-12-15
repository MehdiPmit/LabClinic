<?php

namespace App\Repositories\Clinic;

use App\Models\ClinicSetting;
use App\Repositories\Contracts\ClinicSettingRepositoryInterface;

class ClinicSettingRepository implements ClinicSettingRepositoryInterface
{
    public function current(): ?ClinicSetting
    {
        return ClinicSetting::query()->orderBy('id')->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function upsertCurrent(array $data): ClinicSetting
    {
        $setting = $this->current();

        if ($setting === null) {
            return ClinicSetting::query()->create($data);
        }

        $setting->update($data);

        return $setting->refresh();
    }
}
