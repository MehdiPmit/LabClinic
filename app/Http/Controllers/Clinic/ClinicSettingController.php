<?php

namespace App\Http\Controllers\Clinic;

use App\DTOs\Clinic\ClinicSettingDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinic\UpdateClinicSettingRequest;
use App\Http\Resources\Clinic\ClinicSettingResource;
use App\Models\ClinicSetting;
use App\Services\Clinic\ClinicSettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ClinicSettingController extends Controller
{
    public function __construct(
        private readonly ClinicSettingService $clinicSettings,
    ) {}

    public function edit(): Response
    {
        Gate::authorize('view', ClinicSetting::class);

        return Inertia::render('admin/settings/clinic', [
            'clinicSetting' => ClinicSettingResource::make($this->clinicSettings->current())->resolve(),
        ]);
    }

    public function update(UpdateClinicSettingRequest $request): RedirectResponse
    {
        Gate::authorize('update', ClinicSetting::class);

        $this->clinicSettings->update(ClinicSettingDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Clinic profile and header settings saved.'),
        ]);

        return to_route('admin.settings.clinic.edit');
    }
}
