<?php

namespace App\Http\Controllers\Patient;

use App\DTOs\Patient\PatientDTO;
use App\DTOs\Patient\PatientFilterDTO;
use App\Enums\BloodGroup;
use App\Enums\PatientMatchDecision;
use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\StorePatientRequest;
use App\Http\Requests\Patient\UpdatePatientRequest;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\User\UserResource;
use App\Models\Patient;
use App\Services\Patient\PatientService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function __construct(
        private readonly PatientService $patients,
    ) {}

    /**
     * List patients.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Patient::class);

        return Inertia::render('patients/index', [
            'patients' => PatientResource::collection(
                $this->patients->paginate(PatientFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'blood_group' => $request->input('blood_group'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'stats' => $this->patients->deskStats(),
            'suggestedPatientNo' => $this->patients->nextPatientNumber(),
            'bloodGroups' => $this->bloodGroupOptions(),
            'decisions' => $this->decisionOptions(),
            'users' => UserResource::collection($this->patients->linkableUsers())->resolve(),
            'potentialMatches' => $this->resolvePotentialMatches($request),
        ]);
    }

    /**
     * Create a patient record.
     */
    public function store(StorePatientRequest $request): RedirectResponse
    {
        Gate::authorize('create', Patient::class);

        $this->patients->create(PatientDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient created.'),
        ]);

        return to_route('patients.index');
    }

    /**
     * Update a patient record.
     */
    public function update(UpdatePatientRequest $request, Patient $patient): RedirectResponse
    {
        Gate::authorize('update', $patient);

        $this->patients->update($patient, PatientDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient updated.'),
        ]);

        return to_route('patients.index');
    }

    /**
     * Delete a patient record.
     */
    public function destroy(Patient $patient): RedirectResponse
    {
        Gate::authorize('delete', $patient);

        $this->patients->delete($patient);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient deleted.'),
        ]);

        return to_route('patients.index');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function resolvePotentialMatches(Request $request): array
    {
        $phone = $request->string('match_phone')->toString();
        $name = $request->string('match_name')->toString();

        if ($phone === '' && $name === '') {
            return [];
        }

        $excludeId = $request->filled('match_exclude_id')
            ? $request->integer('match_exclude_id')
            : null;

        return PatientResource::collection(
            $this->patients->findPotentialMatches($phone, $name, $excludeId),
        )->resolve();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function bloodGroupOptions(): array
    {
        return array_map(
            fn (BloodGroup $group): array => [
                'value' => $group->value,
                'label' => $group->label(),
            ],
            BloodGroup::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function decisionOptions(): array
    {
        return array_map(
            fn (PatientMatchDecision $decision): array => [
                'value' => $decision->value,
                'label' => $decision->label(),
            ],
            PatientMatchDecision::cases(),
        );
    }
}
