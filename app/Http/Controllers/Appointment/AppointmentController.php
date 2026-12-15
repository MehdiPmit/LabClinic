<?php

namespace App\Http\Controllers\Appointment;

use App\DTOs\Appointment\AppointmentDTO;
use App\DTOs\Appointment\AppointmentFilterDTO;
use App\DTOs\Appointment\AppointmentTransitionDTO;
use App\DTOs\Appointment\DeskAppointmentDTO;
use App\DTOs\Appointment\TriageAppointmentDTO;
use App\Enums\AppointmentStatus;
use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Appointment\DeskStoreAppointmentRequest;
use App\Http\Requests\Appointment\StoreAppointmentRequest;
use App\Http\Requests\Appointment\TransitionAppointmentRequest;
use App\Http\Requests\Appointment\TriageAppointmentRequest;
use App\Http\Requests\Appointment\UpdateAppointmentRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Billing\BillResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Doctor\DoctorSlotResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\Appointment;
use App\Services\Appointment\AppointmentService;
use App\Services\Doctor\DoctorService;
use App\Services\Doctor\DoctorSlotService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function __construct(
        private readonly AppointmentService $appointments,
        private readonly DoctorService $doctors,
        private readonly DoctorSlotService $slots,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Appointment::class);

        $user = $request->user();
        $filters = AppointmentFilterDTO::fromRequest($request);
        $todaySerials = $this->appointments->todaySerials();
        $pendingFollowUps = $this->appointments->listPendingFollowUps();
        $patients = $this->appointments->listPatients();

        if ($user !== null && ! $user->can('appointment.view.all')) {
            $patient = $user->patient;
            $patientId = $patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $todaySerials = $todaySerials->filter(fn ($appt): bool => $appt->patient_id === $patientId)->values();
            $pendingFollowUps = array_values(array_filter(
                $pendingFollowUps,
                fn (array $item): bool => $item['patient_id'] === $patientId,
            ));
            $patients = $patient !== null ? collect([$patient]) : collect();
        }

        return Inertia::render('appointments/index', [
            'appointments' => AppointmentResource::collection(
                $this->appointments->paginate($filters),
            ),
            'todaySerials' => AppointmentResource::collection($todaySerials)->resolve(),
            'pendingFollowUps' => $pendingFollowUps,
            'suggestedPatientNo' => $this->appointments->nextPatientNumber(),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'doctor_id' => $request->input('doctor_id'),
                'status' => $request->input('status'),
                'from_date' => $request->input('from_date'),
                'to_date' => $request->input('to_date'),
                'order_by' => $request->input('order_by', 'requested_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'paymentMethods' => $this->paymentMethodOptions(),
            'patients' => PatientResource::collection($patients)->resolve(),
            'doctors' => DoctorResource::collection($this->doctors->listAll())->resolve(),
            'availableSlots' => DoctorSlotResource::collection($this->slots->availableSlots())->resolve(),
        ]);
    }

    public function deskStore(DeskStoreAppointmentRequest $request): RedirectResponse
    {
        Gate::authorize('create', Appointment::class);

        $result = $this->appointments->deskBook(DeskAppointmentDTO::fromRequest($request));

        Inertia::flash('last_booked_serial', [
            'appointment' => AppointmentResource::make($result['appointment'])->resolve($request),
            'bill' => $result['bill'] !== null ? BillResource::make($result['bill'])->resolve($request) : null,
            'is_new_patient' => $result['is_new_patient'],
            'resolved_follow_ups' => $result['resolved_follow_ups'],
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Serial booked successfully.'),
        ]);

        return to_route('appointments.index');
    }

    public function store(StoreAppointmentRequest $request): RedirectResponse
    {
        Gate::authorize('create', Appointment::class);

        $this->appointments->create(AppointmentDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Appointment created.'),
        ]);

        return to_route('appointments.index');
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        Gate::authorize('update', $appointment);

        $this->appointments->update($appointment, AppointmentDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Appointment updated.'),
        ]);

        return to_route('appointments.index');
    }

    public function transition(TransitionAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        Gate::authorize('update', $appointment);

        $this->appointments->transition($appointment, AppointmentTransitionDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Appointment status updated.'),
        ]);

        return to_route('appointments.index');
    }

    public function triage(TriageAppointmentRequest $request, Appointment $appointment): RedirectResponse
    {
        Gate::authorize('update', $appointment);

        $dto = TriageAppointmentDTO::fromRequest($request);
        $this->appointments->triage($appointment, $dto);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $dto->sendToDoctor
                ? __('Pre-visit notes saved and patient sent to doctor room.')
                : __('Pre-visit notes saved.'),
        ]);

        return to_route('appointments.index');
    }

    public function destroy(Appointment $appointment): RedirectResponse
    {
        Gate::authorize('delete', $appointment);

        $this->appointments->delete($appointment);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Appointment deleted.'),
        ]);

        return to_route('appointments.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (AppointmentStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            AppointmentStatus::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function paymentMethodOptions(): array
    {
        return array_map(
            fn (PaymentMethod $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ],
            PaymentMethod::cases(),
        );
    }
}
