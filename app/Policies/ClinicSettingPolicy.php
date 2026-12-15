<?php

namespace App\Policies;

use App\Models\ClinicSetting;
use App\Models\User;

class ClinicSettingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('clinic-setting.view') || $user->hasPermissionTo('settings.view');
    }

    public function view(User $user, ClinicSetting $clinicSetting): bool
    {
        return $this->viewAny($user);
    }

    public function update(User $user, ?ClinicSetting $clinicSetting = null): bool
    {
        return $user->hasPermissionTo('clinic-setting.update') || $user->hasPermissionTo('settings.update');
    }
}
