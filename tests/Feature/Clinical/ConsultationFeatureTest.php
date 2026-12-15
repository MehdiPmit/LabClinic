<?php

use App\Enums\AppointmentStatus;
use App\Enums\PrescriptionStatus;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\Doctor;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientReport;
use App\Models\Prescription;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('consultation index loads todayQueue and patient clinical histories', function () {
    $doctor = Doctor::factory()->create();
    $patient = Patient::factory()->create();

    $pastAppointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'doctor_id' => $doctor->id,
        'status' => AppointmentStatus::COMPLETED,
        'requested_at' => now()->subDays(10),
    ]);

    $pastConsultation = Consultation::factory()->create([
        'appointment_id' => $pastAppointment->id,
        'diagnosis' => 'Acute Bronchitis',
        'completed_at' => now()->subDays(10),
    ]);

    Prescription::factory()->create([
        'consultation_id' => $pastConsultation->id,
        'prescription_no' => 'RX-000101',
    ]);

    PatientReport::factory()->create([
        'patient_id' => $patient->id,
        'consultation_id' => $pastConsultation->id,
        'title' => 'Chest X-Ray PA',
    ]);

    $todayAppointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'doctor_id' => $doctor->id,
        'status' => AppointmentStatus::IN_CONSULTATION,
        'requested_at' => now(),
        'queue_no' => 1,
    ]);

    Medicine::factory()->create(['name' => 'Azithromycin 500mg']);

    $this->actingAs(admin())
        ->get(route('consultations.index', ['doctor_id' => $doctor->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('clinical/consultations')
            ->has('todayQueue', 1)
            ->where('todayQueue.0.id', $todayAppointment->id)
            ->has("patientHistories.{$patient->id}.consultations", 1)
            ->where("patientHistories.{$patient->id}.consultations.0.diagnosis", 'Acute Bronchitis')
            ->has("patientHistories.{$patient->id}.consultations.0.prescriptions", 1)
            ->has("patientHistories.{$patient->id}.reports", 1)
            ->where("patientHistories.{$patient->id}.reports.0.title", 'Chest X-Ray PA')
            ->has('medicines', 1)
            ->has('prescriptionStatuses')
            ->has('patients'));
});

test('prescription store, update, and destroy stay in consultations when redirect_to is consultations', function () {
    $doctor = Doctor::factory()->create();
    $patient = Patient::factory()->create();
    $appointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'doctor_id' => $doctor->id,
        'status' => AppointmentStatus::IN_CONSULTATION,
    ]);
    $consultation = Consultation::factory()->create([
        'appointment_id' => $appointment->id,
    ]);
    $medicine = Medicine::factory()->create(['name' => 'Napa 500mg']);

    $this->actingAs(admin())
        ->post(route('prescriptions.store'), [
            'consultation_id' => $consultation->id,
            'issued_at' => now()->toDateTimeString(),
            'status' => PrescriptionStatus::ISSUED->value,
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
            'items' => [
                [
                    'medicine_id' => $medicine->id,
                    'medicine_name' => $medicine->name,
                    'dose' => '1 tablet',
                    'frequency' => '1+0+1',
                    'duration' => '5 days',
                    'instructions' => 'After meal',
                ],
            ],
        ])
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    $prescription = Prescription::query()->where('consultation_id', $consultation->id)->firstOrFail();

    $this->actingAs(admin())
        ->patch(route('prescriptions.update', $prescription), [
            'consultation_id' => $consultation->id,
            'prescription_no' => $prescription->prescription_no,
            'issued_at' => now()->toDateTimeString(),
            'status' => PrescriptionStatus::SHARED->value,
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
            'items' => [
                [
                    'medicine_id' => $medicine->id,
                    'medicine_name' => $medicine->name,
                    'dose' => '1 tablet',
                    'frequency' => '1+1+1',
                    'duration' => '7 days',
                ],
            ],
        ])
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    expect($prescription->refresh()->status)->toBe(PrescriptionStatus::SHARED);

    $this->actingAs(admin())
        ->delete(route('prescriptions.destroy', [
            'prescription' => $prescription->id,
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
        ]))
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    $this->assertDatabaseMissing('prescriptions', ['id' => $prescription->id]);
});

test('patient report store, update, and destroy stay in consultations when redirect_to is consultations', function () {
    Storage::fake('local');

    $doctor = Doctor::factory()->create();
    $patient = Patient::factory()->create();
    $appointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'doctor_id' => $doctor->id,
        'status' => AppointmentStatus::IN_CONSULTATION,
    ]);
    $consultation = Consultation::factory()->create([
        'appointment_id' => $appointment->id,
    ]);

    $this->actingAs(admin())
        ->post(route('patient-reports.store'), [
            'patient_id' => $patient->id,
            'consultation_id' => $consultation->id,
            'title' => 'CBC Report',
            'report_date' => now()->toDateString(),
            'file' => UploadedFile::fake()->create('cbc.pdf', 120, 'application/pdf'),
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
        ])
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    $report = PatientReport::query()->where('patient_id', $patient->id)->firstOrFail();

    $this->actingAs(admin())
        ->patch(route('patient-reports.update', $report), [
            'patient_id' => $patient->id,
            'consultation_id' => $consultation->id,
            'title' => 'CBC Report Updated',
            'report_date' => now()->toDateString(),
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
        ])
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    expect($report->refresh()->title)->toBe('CBC Report Updated');

    $this->actingAs(admin())
        ->delete(route('patient-reports.destroy', [
            'patientReport' => $report->id,
            'redirect_to' => 'consultations',
            'doctor_id' => $doctor->id,
        ]))
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));

    $this->assertDatabaseMissing('patient_reports', ['id' => $report->id]);
});

test('consultation mutations preserve doctor_id query parameter on redirect', function () {
    $doctor = Doctor::factory()->create();
    $appointment = Appointment::factory()->create(['doctor_id' => $doctor->id]);

    $this->actingAs(admin())
        ->post(route('consultations.store'), [
            'appointment_id' => $appointment->id,
            'symptoms' => 'Headache',
            'diagnosis' => 'Migraine',
            'doctor_id' => $doctor->id,
        ])
        ->assertRedirect(route('consultations.index', ['doctor_id' => $doctor->id]));
});

test('prescription pdf streams cleanly with header and footer', function () {
    $consultation = Consultation::factory()->create([
        'symptoms' => 'Fever and body ache',
        'observations' => 'Temp 101F, BP 120/80',
        'diagnosis' => 'Viral fever',
        'treatment_notes' => 'Rest and fluids',
    ]);

    $prescription = Prescription::factory()->create([
        'consultation_id' => $consultation->id,
    ]);

    $prescription->items()->create([
        'medicine_name' => 'Paracetamol 500mg',
        'dose' => '1 tablet',
        'frequency' => '1+0+1',
        'duration' => '5 days',
        'instructions' => 'After meals',
    ]);

    $this->actingAs(admin())
        ->get(route('prescriptions.pdf', $prescription))
        ->assertOk()
        ->assertHeader('content-type', 'application/pdf');
});
