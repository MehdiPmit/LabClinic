<?php

namespace App\Http\Controllers\Doctor;

use App\DTOs\Doctor\DoctorLeaveDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\StoreDoctorLeaveRequest;
use App\Http\Requests\Doctor\UpdateDoctorLeaveRequest;
use App\Models\DoctorLeave;
use App\Services\Doctor\DoctorLeaveService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class DoctorLeaveController extends Controller
{
    public function __construct(
        private readonly DoctorLeaveService $leaves,
    ) {}

    public function store(StoreDoctorLeaveRequest $request): RedirectResponse
    {
        Gate::authorize('create', DoctorLeave::class);

        $this->leaves->create(DoctorLeaveDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor leave recorded.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function update(UpdateDoctorLeaveRequest $request, DoctorLeave $doctorLeave): RedirectResponse
    {
        Gate::authorize('update', $doctorLeave);

        $this->leaves->update($doctorLeave, DoctorLeaveDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor leave updated.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }

    public function destroy(DoctorLeave $doctorLeave): RedirectResponse
    {
        Gate::authorize('delete', $doctorLeave);

        $this->leaves->delete($doctorLeave);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Doctor leave deleted.'),
        ]);

        return back(fallback: route('doctor-slots.index'));
    }
}
