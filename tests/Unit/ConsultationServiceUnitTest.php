<?php

use App\DTOs\Clinical\ConsultationDTO;
use App\DTOs\Clinical\ConsultationFilterDTO;
use App\Enums\AppointmentStatus;
use App\Enums\FollowUpStatus;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\PatientReport;
use App\Repositories\Contracts\AppointmentRepositoryInterface;
use App\Repositories\Contracts\ConsultationRepositoryInterface;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use App\Repositories\Contracts\PatientReportRepositoryInterface;
use App\Services\Audit\AuditLogService;
use App\Services\Clinical\ConsultationService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    $this->consultations = Mockery::mock(ConsultationRepositoryInterface::class);
    $this->appointments = Mockery::mock(AppointmentRepositoryInterface::class);
    $this->followUps = Mockery::mock(FollowUpRepositoryInterface::class);
    $this->reports = Mockery::mock(PatientReportRepositoryInterface::class);
    $this->audit = Mockery::mock(AuditLogService::class);
    $this->audit->shouldReceive('record')->byDefault();

    $this->service = new ConsultationService(
        $this->consultations,
        $this->appointments,
        $this->followUps,
        $this->reports,
        $this->audit,
    );
});

afterEach(function () {
    Mockery::close();
});

test('paginate delegates to consultation repository with expected relations', function () {
    $filters = new ConsultationFilterDTO(search: 'fever', perPage: 15);
    $paginator = Mockery::mock(LengthAwarePaginator::class);

    $this->consultations->shouldReceive('paginate')
        ->once()
        ->with($filters, 15, [
            'appointment.patient',
            'appointment.doctor.user',
            'appointment.doctor.department',
            'prescriptions',
            'followUps',
            'patientReports',
        ])
        ->andReturn($paginator);

    expect($this->service->paginate($filters))->toBe($paginator);
});

test('patientHistories returns empty array when given no patient ids', function () {
    $this->consultations->shouldNotReceive('listByPatientIds');
    $this->reports->shouldNotReceive('listByPatientIds');

    expect($this->service->patientHistories([]))->toBe([]);
});

test('patientHistories groups consultations and reports by patient id', function () {
    $appt1 = Appointment::factory()->make(['id' => 11, 'patient_id' => 5]);
    $appt2 = Appointment::factory()->make(['id' => 12, 'patient_id' => 7]);

    $cons1 = Consultation::factory()->make(['id' => 101, 'appointment_id' => 11]);
    $cons1->setRelation('appointment', $appt1);

    $cons2 = Consultation::factory()->make(['id' => 102, 'appointment_id' => 12]);
    $cons2->setRelation('appointment', $appt2);

    $rep1 = PatientReport::factory()->make(['id' => 201, 'patient_id' => 5]);

    $this->consultations->shouldReceive('listByPatientIds')
        ->once()
        ->with([5, 7, 9])
        ->andReturn(new Collection([$cons1, $cons2]));

    $this->reports->shouldReceive('listByPatientIds')
        ->once()
        ->with([5, 7, 9])
        ->andReturn(new Collection([$rep1]));

    $histories = $this->service->patientHistories([5, 7, 9]);

    expect($histories[5]['consultations'])->toHaveCount(1)
        ->and($histories[5]['consultations']->first()?->id)->toBe(101)
        ->and($histories[5]['reports'])->toHaveCount(1)
        ->and($histories[5]['reports']->first()?->id)->toBe(201)
        ->and($histories[7]['consultations'])->toHaveCount(1)
        ->and($histories[7]['reports'])->toHaveCount(0)
        ->and($histories[9]['consultations'])->toHaveCount(0)
        ->and($histories[9]['reports'])->toHaveCount(0);
});

test('create creates consultation, transitions appointment, and schedules follow-up', function () {
    $actor = admin();
    $this->actingAs($actor);

    $appointment = Appointment::factory()->create();
    $consultation = Consultation::factory()->create([
        'appointment_id' => $appointment->id,
        'completed_at' => now(),
    ]);

    $this->consultations->shouldReceive('create')
        ->once()
        ->with(Mockery::on(fn (array $data): bool => $data['appointment_id'] === $appointment->id
            && $data['diagnosis'] === 'Viral fever'
            && $data['completed_at'] !== null))
        ->andReturn($consultation);

    $this->appointments->shouldReceive('findById')
        ->once()
        ->with($appointment->id)
        ->andReturn($appointment);

    $this->appointments->shouldReceive('update')
        ->once()
        ->with($appointment, ['status' => AppointmentStatus::COMPLETED->value])
        ->andReturn($appointment);

    $this->followUps->shouldReceive('findPendingByConsultationId')
        ->once()
        ->with($consultation->id)
        ->andReturnNull();

    $this->followUps->shouldReceive('create')
        ->once()
        ->with([
            'consultation_id' => $consultation->id,
            'visit_date' => '2026-12-15',
            'status' => FollowUpStatus::PENDING->value,
            'notes' => 'Bring CBC report',
        ]);

    $result = $this->service->create(new ConsultationDTO(
        appointmentId: $appointment->id,
        symptoms: 'Fever',
        diagnosis: 'Viral fever',
        complete: true,
        followUpDate: '2026-12-15',
        followUpNotes: 'Bring CBC report',
    ));

    expect($result->id)->toBe($consultation->id);
});

test('delete delegates to repository', function () {
    $consultation = Consultation::factory()->make(['id' => 10]);

    $this->consultations->shouldReceive('delete')
        ->once()
        ->with($consultation)
        ->andReturnTrue();

    expect($this->service->delete($consultation))->toBeTrue();
});
