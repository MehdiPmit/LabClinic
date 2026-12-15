<?php

use App\Enums\AppointmentStatus;
use App\Enums\FollowUpStatus;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\FollowUp;
use App\Models\Patient;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('appointments index searches by doctor name, registration number, department name, and filters by doctor_id', function () {
    $cardiology = Department::factory()->create(['name' => 'Cardiology']);
    $pediatrics = Department::factory()->create(['name' => 'Pediatrics']);

    $cardioUser = User::factory()->create([
        'name' => 'Dr. Ayesha Karim',
        'email' => 'ayesha@clinic.test',
    ]);
    $pediaUser = User::factory()->create([
        'name' => 'Dr. Nabil Hasan',
        'email' => 'nabil@clinic.test',
    ]);

    $cardioDoctor = Doctor::factory()->create([
        'user_id' => $cardioUser->id,
        'department_id' => $cardiology->id,
        'registration_no' => 'BMDC-99881',
    ]);
    $pediaDoctor = Doctor::factory()->create([
        'user_id' => $pediaUser->id,
        'department_id' => $pediatrics->id,
        'registration_no' => 'BMDC-77662',
    ]);

    $cardioAppointment = Appointment::factory()->create([
        'doctor_id' => $cardioDoctor->id,
    ]);
    $pediaAppointment = Appointment::factory()->create([
        'doctor_id' => $pediaDoctor->id,
    ]);

    $actor = admin();

    // Search by doctor registration_no
    $this->actingAs($actor)
        ->get(route('appointments.index', ['search' => 'BMDC-99881']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('appointments/index')
            ->has('appointments.data', 1)
            ->where('appointments.data.0.id', $cardioAppointment->id));

    // Search by doctor department name
    $this->actingAs($actor)
        ->get(route('appointments.index', ['search' => 'Pediatrics']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('appointments/index')
            ->has('appointments.data', 1)
            ->where('appointments.data.0.id', $pediaAppointment->id));

    // Filter by doctor_id
    $this->actingAs($actor)
        ->get(route('appointments.index', ['doctor_id' => $cardioDoctor->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('appointments/index')
            ->has('appointments.data', 1)
            ->where('appointments.data.0.id', $cardioAppointment->id));
});

test('assistant can save pre-visit triage draft and send patient to doctor room', function () {
    $appointment = Appointment::factory()->create([
        'status' => AppointmentStatus::CHECKED_IN,
        'checked_in_at' => now(),
        'queue_no' => 1,
    ]);

    $assistant = makeUserWithPermissions(['appointment.view.all', 'appointment.update']);

    // Save draft without sending to doctor room
    $this->actingAs($assistant)
        ->post(route('appointments.triage', $appointment), [
            'symptoms' => 'Fever and headache for 2 days',
            'observations' => 'BP 120/80, Temp 101.2F',
            'send_to_doctor' => false,
        ])
        ->assertRedirect(route('appointments.index'));

    $appointment->refresh();
    expect($appointment->status)->toBe(AppointmentStatus::CHECKED_IN);

    $consultation = Consultation::query()->where('appointment_id', $appointment->id)->first();
    expect($consultation)->not->toBeNull()
        ->and($consultation->symptoms)->toBe('Fever and headache for 2 days')
        ->and($consultation->observations)->toBe('BP 120/80, Temp 101.2F')
        ->and($consultation->completed_at)->toBeNull();

    // Update triage and send to doctor room
    $this->actingAs($assistant)
        ->post(route('appointments.triage', $appointment), [
            'symptoms' => 'Fever, headache, mild cough',
            'observations' => 'BP 120/80, Temp 101.2F, SpO2 98%',
            'send_to_doctor' => true,
        ])
        ->assertRedirect(route('appointments.index'));

    $appointment->refresh();
    $consultation->refresh();
    expect($appointment->status)->toBe(AppointmentStatus::READY_FOR_DOCTOR)
        ->and($consultation->symptoms)->toBe('Fever, headache, mild cough')
        ->and($consultation->observations)->toBe('BP 120/80, Temp 101.2F, SpO2 98%');
});

test('unauthorized user cannot submit pre-visit triage', function () {
    $appointment = Appointment::factory()->create([
        'status' => AppointmentStatus::CHECKED_IN,
    ]);

    $this->actingAs(member())
        ->post(route('appointments.triage', $appointment), [
            'symptoms' => 'Cough',
            'observations' => 'BP 110/70',
            'send_to_doctor' => true,
        ])
        ->assertForbidden();
});

test('checking in an appointment automatically marks the patient pending follow-up as completed', function () {
    $patient = Patient::factory()->create();
    $previousAppointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'status' => AppointmentStatus::COMPLETED,
    ]);
    $previousConsultation = Consultation::factory()->create([
        'appointment_id' => $previousAppointment->id,
    ]);
    $followUp = FollowUp::factory()->create([
        'consultation_id' => $previousConsultation->id,
        'visit_date' => now()->toDateString(),
        'status' => FollowUpStatus::PENDING,
    ]);

    $newAppointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'status' => AppointmentStatus::CONFIRMED,
    ]);

    $this->actingAs(admin())
        ->post(route('appointments.transition', $newAppointment), [
            'status' => AppointmentStatus::CHECKED_IN->value,
        ])
        ->assertRedirect(route('appointments.index'));

    expect($followUp->refresh()->status)->toBe(FollowUpStatus::COMPLETED);
});

test('desk serial booking assigns sequential daily serial numbers across all doctors', function () {
    $doctorA = Doctor::factory()->create(['visit_fee' => 750]);
    $doctorB = Doctor::factory()->create(['visit_fee' => 1000]);
    $patientA = Patient::factory()->create();
    $patientB = Patient::factory()->create();
    $actor = admin();

    $this->actingAs($actor)
        ->post(route('appointments.desk'), [
            'patient_id' => $patientA->id,
            'doctor_id' => $doctorA->id,
            'status' => AppointmentStatus::CHECKED_IN->value,
            'requested_at' => now()->toIso8601String(),
            'collect_payment' => false,
        ])
        ->assertRedirect(route('appointments.index'));

    $this->actingAs($actor)
        ->post(route('appointments.desk'), [
            'patient_id' => $patientB->id,
            'doctor_id' => $doctorB->id,
            'status' => AppointmentStatus::CHECKED_IN->value,
            'requested_at' => now()->toIso8601String(),
            'collect_payment' => false,
        ])
        ->assertRedirect(route('appointments.index'));

    $first = Appointment::query()->where('patient_id', $patientA->id)->firstOrFail();
    $second = Appointment::query()->where('patient_id', $patientB->id)->firstOrFail();

    expect($first->queue_no)->toBe(1)
        ->and($second->queue_no)->toBe(2);

    $this->actingAs($actor)
        ->get(route('appointments.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('todaySerials.0.queue_no', 1)
            ->where('todaySerials.1.queue_no', 2));
});
