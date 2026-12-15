<?php

namespace App\Http\Controllers\Patient;

use App\DTOs\Patient\ReminderPreferenceDTO;
use App\DTOs\Patient\ReminderPreferenceFilterDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\UpsertReminderPreferenceRequest;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\Patient\ReminderPreferenceResource;
use App\Models\ReminderPreference;
use App\Services\Patient\PatientService;
use App\Services\Patient\ReminderPreferenceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ReminderPreferenceController extends Controller
{
    public function __construct(
        private readonly ReminderPreferenceService $preferences,
        private readonly PatientService $patients,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', ReminderPreference::class);

        return Inertia::render('patients/reminder-preferences', [
            'preferences' => ReminderPreferenceResource::collection(
                $this->preferences->paginate(ReminderPreferenceFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'order_by' => $request->input('order_by', 'updated_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'patients' => PatientResource::collection($this->patients->listAll())->resolve(),
        ]);
    }

    public function upsert(UpsertReminderPreferenceRequest $request): RedirectResponse
    {
        Gate::authorize('upsert', ReminderPreference::class);

        $this->preferences->upsert(ReminderPreferenceDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Reminder preferences saved.'),
        ]);

        return to_route('reminder-preferences.index');
    }
}
