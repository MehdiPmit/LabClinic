<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Appointment\AppointmentTransitionDTO;
use App\DTOs\Clinical\ConsultationDTO;
use App\DTOs\Clinical\ConsultationFilterDTO;
use App\Enums\PrescriptionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Appointment\TransitionAppointmentRequest;
use App\Http\Requests\Clinical\StoreConsultationRequest;
use App\Http\Requests\Clinical\UpdateConsultationRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Clinical\MedicineResource;
use App\Http\Resources\Clinical\PatientReportResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Services\Appointment\AppointmentService;
use App\Services\Clinical\ConsultationService;
use App\Services\Clinical\MedicineService;
use App\Services\Doctor\DoctorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ConsultationController extends Controller
{
    public function __construct(
        private readonly ConsultationService $consultations,
        private readonly AppointmentService $appointments,
        private readonly DoctorService $doctors,
        private readonly MedicineService $medicines,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Consultation::class);

        $user = $request->user();
        $selectedDoctorId = $request->filled('doctor_id')
            ? $request->integer('doctor_id')
            : null;

        $todayQueue = $this->appointments->todayQueue($selectedDoctorId);
        $filters = ConsultationFilterDTO::fromRequest($request);
        $patients = $this->appointments->listPatients();

        if ($user !== null && ! $user->can('consultation.view.all')) {
            $patient = $user->patient;
            $patientId = $patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $todayQueue = $todayQueue->filter(fn ($appt): bool => $appt->patient_id === $patientId)->values();
            $patients = $patient !== null ? collect([$patient]) : collect();
        }

        /** @var array<int, int> $patientIds */
        $patientIds = $todayQueue
            ->pluck('patient_id')
            ->filter(fn (mixed $id): bool => is_numeric($id))
            ->map(fn (mixed $id): int => (int) $id)
            ->unique()
            ->values()
            ->all();

        $rawHistories = $this->consultations->patientHistories($patientIds);
        $patientHistories = [];

        foreach ($patientIds as $patientId) {
            $entry = $rawHistories[$patientId] ?? null;
            $patientHistories[(string) $patientId] = [
                'consultations' => $entry !== null
                    ? ConsultationResource::collection($entry['consultations'])->resolve($request)
                    : [],
                'reports' => $entry !== null
                    ? PatientReportResource::collection($entry['reports'])->resolve($request)
                    : [],
            ];
        }

        return Inertia::render('clinical/consultations', [
            'consultations' => ConsultationResource::collection(
                $this->consultations->paginate($filters),
            ),
            'todayQueue' => AppointmentResource::collection($todayQueue)->resolve($request),
            'patientHistories' => $patientHistories,
            'doctors' => DoctorResource::collection($this->doctors->listAll())->resolve($request),
            'medicines' => MedicineResource::collection($this->medicines->listAll())->resolve($request),
            'prescriptionStatuses' => array_map(
                fn (PrescriptionStatus $status): array => [
                    'value' => $status->value,
                    'label' => $status->label(),
                ],
                PrescriptionStatus::cases(),
            ),
            'patients' => PatientResource::collection($patients)->resolve($request),
            'selectedDoctorId' => $selectedDoctorId,
            'filters' => [
                'search' => $request->input('search'),
                'appointment_id' => $request->input('appointment_id'),
                'completed' => $request->input('completed'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'appointments' => AppointmentResource::collection($this->appointments->listForSelect())->resolve($request),
        ]);
    }

    public function store(StoreConsultationRequest $request): RedirectResponse
    {
        Gate::authorize('create', Consultation::class);

        $this->consultations->create(ConsultationDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Consultation saved.'),
        ]);

        return $this->redirectToConsultations($request);
    }

    public function update(UpdateConsultationRequest $request, Consultation $consultation): RedirectResponse
    {
        Gate::authorize('update', $consultation);

        $this->consultations->update($consultation, ConsultationDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Consultation updated.'),
        ]);

        return $this->redirectToConsultations($request);
    }

    public function transitionAppointment(TransitionAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        Gate::authorize('update', $appointment);

        $this->appointments->transition($appointment, AppointmentTransitionDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Queue status updated.'),
        ]);

        return $this->redirectToConsultations($request);
    }

    public function destroy(Request $request, Consultation $consultation): RedirectResponse
    {
        Gate::authorize('delete', $consultation);

        $this->consultations->delete($consultation);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Consultation deleted.'),
        ]);

        return $this->redirectToConsultations($request);
    }

    private function redirectToConsultations(Request $request): RedirectResponse
    {
        $doctorId = $request->filled('doctor_id') ? $request->integer('doctor_id') : null;

        return to_route('consultations.index', array_filter([
            'doctor_id' => $doctorId,
        ]));
    }
}
