<?php

namespace App\Http\Controllers\Doctor;

use App\DTOs\Doctor\DoctorScheduleDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\StoreDoctorScheduleRequest;
use App\Http\Requests\Doctor\UpdateDoctorScheduleRequest;
use App\Models\DoctorSchedule;
use App\Services\Doctor\DoctorScheduleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class DoctorScheduleController extends Controller
{
    public function __construct(
        private readonly DoctorScheduleService $schedules,
    ) {}

    public function store(StoreDoctorScheduleRequest $request): RedirectResponse
    {
        Gate::authorize('create', DoctorSchedule::class);

        $this->schedules->create(DoctorScheduleDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor schedule added.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function update(UpdateDoctorScheduleRequest $request, DoctorSchedule $doctorSchedule): RedirectResponse
    {
        Gate::authorize('update', $doctorSchedule);

        $this->schedules->update($doctorSchedule, DoctorScheduleDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor schedule updated.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function destroy(DoctorSchedule $doctorSchedule): RedirectResponse
    {
        Gate::authorize('delete', $doctorSchedule);

        $this->schedules->delete($doctorSchedule);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor schedule deleted.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }
}
