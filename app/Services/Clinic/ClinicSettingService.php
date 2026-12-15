<?php

namespace App\Services\Clinic;

use App\DTOs\Clinic\ClinicSettingDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Models\ClinicSetting;
use App\Repositories\Contracts\ClinicSettingRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Support\Facades\DB;
use Throwable;

class ClinicSettingService
{
    public function __construct(
        protected ClinicSettingRepositoryInterface $clinicSettings,
        protected AuditLogService $audit,
    ) {}

    public function current(): ClinicSetting
    {
        try {
            $existing = $this->clinicSettings->current();
        } catch (Throwable) {
            // The database or clinic_settings table may not exist yet (e.g. first-run /setup).
            $existing = null;
        }

        if ($existing !== null) {
            return $existing;
        }

        return new ClinicSetting([
            'clinic_name' => (string) config('app.name', 'LabClinic'),
            'address' => '',
            'phone' => '',
            'ambulance_phone' => '',
            'latitude' => null,
            'longitude' => null,
            'prescription_header' => null,
            'receipt_header' => null,
            'visit_reminder_minutes' => 120,
            'followup_reminder_minutes' => 1440,
        ]);
    }

    public function update(ClinicSettingDTO $dto): ClinicSetting
    {
        return DB::transaction(function () use ($dto): ClinicSetting {
            $setting = $this->clinicSettings->upsertCurrent($dto->toArray());

            $this->audit->record(
                AuditEvent::CLINIC_SETTINGS_UPDATED,
                $setting,
                ['clinic_name' => $setting->clinic_name],
                actor: auth()->user(),
                channel: AuditLogName::SETTINGS,
            );

            return $setting;
        });
    }
}
