<?php

use App\Enums\BillStatus;
use App\Enums\PaymentMethod;
use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\Bill;
use App\Models\Consultation;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\PatientReport;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('patient user sees own portal data on dashboard and cannot access admin routes', function () {
    Storage::fake('local');
    Storage::disk('local')->put('reports/sample.pdf', '%PDF-1.4 test');

    $patientUser = User::factory()->create();
    $patientUser->assignRole(UserRole::PATIENT->value);

    $patient = Patient::factory()->withUser($patientUser)->create([
        'name' => 'Portal Patient',
    ]);

    $otherPatient = Patient::factory()->create();

    $appointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
    ]);

    $consultation = Consultation::factory()->create([
        'appointment_id' => $appointment->id,
    ]);

    $prescription = Prescription::factory()->create([
        'consultation_id' => $consultation->id,
    ]);

    $report = PatientReport::factory()->create([
        'patient_id' => $patient->id,
        'consultation_id' => $consultation->id,
        'title' => 'CBC Blood Report',
        'storage_key' => 'reports/sample.pdf',
        'mime_type' => 'application/pdf',
        'uploaded_by' => $patientUser->id,
    ]);

    $otherReport = PatientReport::factory()->create([
        'patient_id' => $otherPatient->id,
        'storage_key' => 'reports/sample.pdf',
        'mime_type' => 'application/pdf',
        'uploaded_by' => User::factory()->create()->id,
    ]);

    $bill = Bill::factory()->create([
        'patient_id' => $patient->id,
        'status' => BillStatus::PAID,
    ]);

    Payment::factory()->create([
        'bill_id' => $bill->id,
        'amount' => 1200,
        'method' => PaymentMethod::CASH,
    ]);

    $this->actingAs($patientUser)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard')
            ->where('patientPortal.patient.id', $patient->id)
            ->has('patientPortal.appointments', 1)
            ->has('patientPortal.consultations', 1)
            ->has('patientPortal.prescriptions', 1)
            ->has('patientPortal.patientReports', 1)
            ->has('patientPortal.bills', 1));

    $this->actingAs($patientUser)
        ->get(route('patient-reports.download', $report))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('prescriptions.pdf', $prescription))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('patient-reports.download', $otherReport))
        ->assertForbidden();

    $this->actingAs($patientUser)
        ->get(route('patients.index'))
        ->assertForbidden();

    $this->actingAs($patientUser)
        ->get(route('users.index'))
        ->assertForbidden();

    $this->actingAs($patientUser)
        ->get(route('appointments.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('consultations.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('prescriptions.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('patient-reports.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('bills.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('feedback.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('doctor-reviews.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('complaints.index'))
        ->assertOk();

    $this->actingAs($patientUser)
        ->get(route('follow-ups.index'))
        ->assertForbidden();

    $this->actingAs($patientUser)
        ->get(route('room-bookings.index'))
        ->assertForbidden();

    $this->actingAs($patientUser)
        ->get(route('payments.index'))
        ->assertForbidden();
});

test('staff can create a patient with a dedicated patient login account', function () {
    $staff = admin();

    $this->actingAs($staff)
        ->post(route('patients.store'), [
            'name' => 'New Portal Patient',
            'phone' => '01700001111',
            'account_mode' => 'create',
            'login_email' => 'portal.patient@example.test',
            'login_password' => 'secret123',
        ])
        ->assertRedirect();

    $user = User::query()->where('email', 'portal.patient@example.test')->first();
    expect($user)->not->toBeNull();
    expect($user->hasRole(UserRole::PATIENT->value))->toBeTrue();

    $patient = Patient::query()->where('user_id', $user->id)->first();
    expect($patient)->not->toBeNull();
    expect($patient->name)->toBe('New Portal Patient');
});

test('doctor user can access clinical pages and sees own appointments on dashboard', function () {
    $doctorUser = User::factory()->create();
    $doctorUser->assignRole(UserRole::DOCTOR->value);

    $doctor = Doctor::factory()->create([
        'user_id' => $doctorUser->id,
    ]);

    Appointment::factory()->create([
        'doctor_id' => $doctor->id,
    ]);

    $this->actingAs($doctorUser)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard')
            ->where('patientPortal', null));

    $this->actingAs($doctorUser)
        ->get(route('consultations.index'))
        ->assertOk();

    $this->actingAs($doctorUser)
        ->get(route('prescriptions.index'))
        ->assertOk();

    $this->actingAs($doctorUser)
        ->get(route('appointments.index'))
        ->assertForbidden();

    $this->actingAs($doctorUser)
        ->get(route('patient-reports.index'))
        ->assertForbidden();

    $this->actingAs($doctorUser)
        ->get(route('departments.index'))
        ->assertForbidden();

    $this->actingAs($doctorUser)
        ->get(route('doctors.index'))
        ->assertForbidden();

    $this->actingAs($doctorUser)
        ->get(route('medicines.index'))
        ->assertForbidden();

    $this->actingAs($doctorUser)
        ->get(route('users.index'))
        ->assertForbidden();
});

test('admin user can manage users, patients, and bills', function () {
    $admin = admin();

    $this->actingAs($admin)
        ->get(route('users.index'))
        ->assertOk();

    $this->actingAs($admin)
        ->get(route('patients.index'))
        ->assertOk();

    $this->actingAs($admin)
        ->get(route('bills.index'))
        ->assertOk();
});
