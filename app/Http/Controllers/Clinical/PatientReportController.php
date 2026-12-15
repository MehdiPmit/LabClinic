<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Clinical\PatientReportDTO;
use App\DTOs\Clinical\PatientReportFilterDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinical\StorePatientReportRequest;
use App\Http\Requests\Clinical\UpdatePatientReportRequest;
use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Clinical\PatientReportResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\PatientReport;
use App\Services\Clinical\ConsultationService;
use App\Services\Clinical\PatientReportService;
use App\Services\Patient\PatientService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PatientReportController extends Controller
{
    public function __construct(
        private readonly PatientReportService $reports,
        private readonly PatientService $patients,
        private readonly ConsultationService $consultations,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PatientReport::class);

        $user = $request->user();
        $filters = PatientReportFilterDTO::fromRequest($request);
        $patients = $this->patients->listAll();
        $consultations = $this->consultations->listForSelect();

        if ($user !== null && ! $user->can('patient-report.view.all')) {
            $patient = $user->patient;
            $patientId = $patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $patients = $patient !== null ? collect([$patient]) : collect();
            $consultations = $consultations->filter(
                fn ($consultation): bool => $consultation->appointment->patient_id === $patientId,
            )->values();
        }

        return Inertia::render('clinical/patient-reports', [
            'reports' => PatientReportResource::collection(
                $this->reports->paginate($filters),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'consultation_id' => $request->input('consultation_id'),
                'order_by' => $request->input('order_by', 'report_date'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'patients' => PatientResource::collection($patients)->resolve(),
            'consultations' => ConsultationResource::collection($consultations)->resolve(),
        ]);
    }

    public function store(StorePatientReportRequest $request): RedirectResponse
    {
        Gate::authorize('create', PatientReport::class);

        $this->reports->create(PatientReportDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient report uploaded.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    public function update(UpdatePatientReportRequest $request, PatientReport $patientReport): RedirectResponse
    {
        Gate::authorize('update', $patientReport);

        $this->reports->update($patientReport, PatientReportDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient report updated.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    public function download(PatientReport $patientReport): StreamedResponse
    {
        Gate::authorize('view', $patientReport);

        abort_unless(Storage::disk('local')->exists($patientReport->storage_key), 404);

        return Storage::disk('local')->download(
            $patientReport->storage_key,
            basename($patientReport->storage_key),
        );
    }

    public function destroy(Request $request, PatientReport $patientReport): RedirectResponse
    {
        Gate::authorize('delete', $patientReport);

        $this->reports->delete($patientReport);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient report deleted.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    private function redirectAfterMutation(Request $request): RedirectResponse
    {
        if ($request->string('redirect_to')->toString() === 'consultations') {
            $doctorId = $request->filled('doctor_id') ? $request->integer('doctor_id') : null;

            return to_route('consultations.index', array_filter([
                'doctor_id' => $doctorId,
            ]));
        }

        if ($request->string('redirect_to')->toString() === 'room-bookings') {
            return to_route('room-bookings.index');
        }

        return to_route('patient-reports.index');
    }
}
