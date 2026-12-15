<?php

use App\Enums\AssistantMode;
use App\Enums\BillStatus;
use App\Enums\ComplaintStatus;
use App\Enums\PatientAssistantMessageRole;
use App\Enums\PaymentMethod;
use App\Enums\RoomStatus;
use App\Models\Appointment;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Complaint;
use App\Models\Consultation;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Models\MedicationSchedule;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientAssistantConversation;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\Room;
use App\Models\Service;
use App\Repositories\Contracts\PatientAssistantRepositoryInterface;
use App\Services\Assistant\PatientAssistantResponder;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;

beforeEach(function () {
    config([
        'ai.providers.groq.key' => 'test-groq-key',
        'ai.providers.groq.models.text.default' => 'openai/gpt-oss-20b',
    ]);
});

test('a linked patient can chat and see their saved conversation', function () {
    $user = makeUser();
    Patient::factory()->withUser($user)->create();

    $responder = Mockery::mock(PatientAssistantResponder::class);
    $responder->shouldReceive('respond')
        ->once()
        ->with('What time should I take my medicine?', Mockery::type('string'), [], AssistantMode::PATIENT)
        ->andReturn('Check the times listed on your active prescription.');
    app()->instance(PatientAssistantResponder::class, $responder);

    $this->actingAs($user)
        ->get(route('patient-assistant.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patient-assistant/index')
            ->where('conversation', null)
            ->where('mode', 'patient'));

    $this->actingAs($user)
        ->post(route('patient-assistant.store'), [
            'message' => 'What time should I take my medicine?',
        ])
        ->assertRedirect(route('patient-assistant.index'));

    $conversation = PatientAssistantConversation::query()->where('user_id', $user->id)->firstOrFail();

    $this->assertDatabaseHas('patient_assistant_messages', [
        'conversation_id' => $conversation->id,
        'role' => PatientAssistantMessageRole::USER->value,
        'content' => 'What time should I take my medicine?',
    ]);
    $this->assertDatabaseHas('patient_assistant_messages', [
        'conversation_id' => $conversation->id,
        'role' => PatientAssistantMessageRole::ASSISTANT->value,
        'content' => 'Check the times listed on your active prescription.',
    ]);
});

test('any signed-in user can chat without receiving patient medication details', function () {
    $user = makeUser();

    $responder = Mockery::mock(PatientAssistantResponder::class);
    $responder->shouldReceive('respond')
        ->once()
        ->with(
            'What are the clinic fees?',
            Mockery::on(fn (string $context): bool => str_contains($context, 'no personal medication information')
                && ! str_contains($context, 'Patient medicine')),
            [],
            AssistantMode::PATIENT,
        )
        ->andReturn('Please check with the clinic for current fees.');
    app()->instance(PatientAssistantResponder::class, $responder);

    $this->actingAs($user)
        ->getJson(route('patient-assistant.index'))
        ->assertOk()
        ->assertJsonPath('conversation', null)
        ->assertJsonPath('mode', 'patient');

    $this->actingAs($user)
        ->postJson(route('patient-assistant.store'), ['message' => 'What are the clinic fees?'])
        ->assertOk()
        ->assertJsonPath('mode', 'patient')
        ->assertJsonPath('conversation.messages.0.content', 'What are the clinic fees?')
        ->assertJsonPath('conversation.messages.1.content', 'Please check with the clinic for current fees.');
});

test('logged-in admin gets admin mode and full system operational context', function () {
    $admin = admin();
    $patient = Patient::factory()->create(['name' => 'Rahim Uddin']);
    $doctor = Doctor::factory()->create();
    $appointment = Appointment::factory()->create([
        'patient_id' => $patient->id,
        'doctor_id' => $doctor->id,
    ]);

    Room::factory()->create([
        'room_no' => '305-A',
        'status' => RoomStatus::OCCUPIED,
    ]);
    Service::factory()->create(['name' => 'Complete Blood Count', 'price' => '850.00']);
    Medicine::factory()->create(['name' => 'Napa Extra', 'mrp_price' => '30.00']);

    $bill = Bill::factory()->create([
        'patient_id' => $patient->id,
        'bill_no' => 'BILL-9001',
        'status' => BillStatus::PARTIAL,
        'discount' => '0.00',
        'created_by' => $admin->id,
    ]);
    BillItem::factory()->create([
        'bill_id' => $bill->id,
        'quantity' => 1,
        'unit_price' => '1500.00',
    ]);
    Payment::factory()->create([
        'bill_id' => $bill->id,
        'amount' => '1000.00',
        'method' => PaymentMethod::CASH,
        'received_by' => $admin->id,
    ]);
    Complaint::factory()->create([
        'appointment_id' => $appointment->id,
        'message' => 'Waiting area fan was noisy.',
        'status' => ComplaintStatus::OPEN,
    ]);

    $responder = Mockery::mock(PatientAssistantResponder::class);
    $responder->shouldReceive('respond')
        ->once()
        ->with(
            'Give me a full clinic operations overview',
            Mockery::on(fn (string $context): bool => str_contains($context, 'LabClinic system modules and navigation options')
                && str_contains($context, 'Room 305-A')
                && str_contains($context, 'Complete Blood Count')
                && str_contains($context, 'Napa Extra')
                && str_contains($context, 'BILL-9001')
                && str_contains($context, 'Waiting area fan was noisy.')),
            [],
            AssistantMode::ADMIN,
        )
        ->andReturn("### Clinic Operations Overview\n- **Open bills:** 1");
    app()->instance(PatientAssistantResponder::class, $responder);

    $this->actingAs($admin)
        ->getJson(route('patient-assistant.index'))
        ->assertOk()
        ->assertJsonPath('mode', 'admin');

    $this->actingAs($admin)
        ->postJson(route('patient-assistant.store'), ['message' => 'Give me a full clinic operations overview'])
        ->assertOk()
        ->assertJsonPath('mode', 'admin')
        ->assertJsonPath('conversation.messages.1.content', "### Clinic Operations Overview\n- **Open bills:** 1");
});

test('non-admin context never leaks admin billing or complaints data', function () {
    $patientUser = makeUser();
    $patient = Patient::factory()->withUser($patientUser)->create();
    $appointment = Appointment::factory()->create(['patient_id' => $patient->id]);

    Bill::factory()->create([
        'patient_id' => $patient->id,
        'bill_no' => 'BILL-SECRET-1',
        'status' => BillStatus::ISSUED,
        'created_by' => superAdmin()->id,
    ]);
    Complaint::factory()->create([
        'appointment_id' => $appointment->id,
        'message' => 'Private admin complaint summary.',
        'status' => ComplaintStatus::OPEN,
    ]);

    $context = app(PatientAssistantRepositoryInterface::class)->clinicContextFor($patientUser);

    expect($context)
        ->not->toContain('BILL-SECRET-1')
        ->not->toContain('Private admin complaint summary.')
        ->not->toContain('LabClinic system modules and navigation options');
});

test('assistant reports missing Groq configuration before storing a message', function () {
    config(['ai.providers.groq.key' => null]);
    $user = makeUser();

    $this->actingAs($user)
        ->postJson(route('patient-assistant.store'), ['message' => 'What are the clinic fees?'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'message' => 'The clinic AI assistant is not configured. Please contact the administrator.',
        ]);

    $this->assertDatabaseCount('patient_assistant_conversations', 0);
    $this->assertDatabaseCount('patient_assistant_messages', 0);
});

test('invalid Groq key explains the configuration problem without storing an unanswered message', function () {
    Http::fake([
        '*' => Http::response([
            'error' => [
                'message' => 'Invalid API Key',
                'type' => 'invalid_request_error',
                'code' => 'invalid_api_key',
            ],
        ], 401),
    ]);

    $this->actingAs(makeUser())
        ->postJson(route('patient-assistant.store'), ['message' => 'What are the clinic fees?'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'message' => 'The Groq API key is invalid. Ask the administrator to replace GROQ_API_KEY.',
        ]);

    $this->assertDatabaseCount('patient_assistant_conversations', 0);
    $this->assertDatabaseCount('patient_assistant_messages', 0);
});

test('unavailable Groq model returns a clean validation message instead of a 500 error', function () {
    Http::fake([
        '*' => Http::response([
            'error' => [
                'message' => 'The model `openai/gpt-oss-20b` does not exist or you do not have access to it.',
                'type' => 'invalid_request_error',
                'code' => 'model_not_found',
            ],
        ], 404),
    ]);

    $this->actingAs(makeUser())
        ->postJson(route('patient-assistant.store'), ['message' => 'What are the clinic fees?'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'message' => 'The configured Groq model (openai/gpt-oss-20b) is unavailable. Ask the administrator to update GROQ_MODEL and restart the server.',
        ]);

    $this->assertDatabaseCount('patient_assistant_conversations', 0);
    $this->assertDatabaseCount('patient_assistant_messages', 0);
});

test('temporary Groq outages return a clean validation message instead of a 500 error', function () {
    Http::fake([
        '*' => Http::response([
            'error' => [
                'message' => 'Service unavailable',
                'type' => 'server_error',
            ],
        ], 503),
    ]);

    $this->actingAs(makeUser())
        ->postJson(route('patient-assistant.store'), ['message' => 'What are the clinic fees?'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'message' => 'The AI assistant is temporarily unavailable. Please try again in a moment.',
        ]);

    $this->assertDatabaseCount('patient_assistant_conversations', 0);
    $this->assertDatabaseCount('patient_assistant_messages', 0);
});

test('only permitted administrators can review all patient assistant conversations', function () {
    $patient = makeUser();
    $otherPatient = makeUser();
    Patient::factory()->withUser($patient)->create();
    Patient::factory()->withUser($otherPatient)->create();

    $conversation = PatientAssistantConversation::query()->create(['user_id' => $patient->id]);
    $conversation->messages()->create([
        'role' => PatientAssistantMessageRole::USER,
        'content' => 'What is the visit fee?',
    ]);

    $this->actingAs($patient)
        ->get(route('admin.patient-assistant.index'))
        ->assertForbidden();

    $reviewer = makeUserWithPermissions(['patient-assistant.view.all']);

    $this->actingAs($reviewer)
        ->get(route('admin.patient-assistant.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patient-assistant/admin')
            ->has('conversations.data', 1)
            ->where('conversations.data.0.user.name', $patient->name));

    $this->actingAs($reviewer)
        ->get(route('admin.patient-assistant.show', $conversation))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patient-assistant/show')
            ->where('conversation.messages.0.content', 'What is the visit fee?'));
});

test('patient questions are validated before they are stored', function () {
    $user = makeUser();
    Patient::factory()->withUser($user)->create();

    $this->actingAs($user)
        ->post(route('patient-assistant.store'), ['message' => str_repeat('a', 2001)])
        ->assertSessionHasErrors('message');

    $this->assertDatabaseCount('patient_assistant_messages', 0);
});

test('assistant context includes only the signed-in patient medication schedule', function () {
    $user = makeUser();
    $patient = Patient::factory()->withUser($user)->create();
    $otherPatient = Patient::factory()->create();

    $doctor = Doctor::factory()->create();
    DoctorSchedule::factory()->create([
        'doctor_id' => $doctor->id,
        'weekday' => 2,
        'start_time' => '09:00:00',
        'end_time' => '13:00:00',
    ]);

    $appointment = Appointment::factory()->create(['patient_id' => $patient->id]);
    $consultation = Consultation::factory()->create(['appointment_id' => $appointment->id]);
    $prescription = Prescription::factory()->create(['consultation_id' => $consultation->id]);
    $item = PrescriptionItem::factory()->create([
        'prescription_id' => $prescription->id,
        'medicine_name' => 'Patient medicine',
    ]);
    $schedule = MedicationSchedule::factory()->create([
        'prescription_item_id' => $item->id,
        'start_date' => today(),
        'end_date' => today()->addWeek(),
    ]);
    $schedule->times()->create(['taking_time' => '08:30:00']);

    $otherAppointment = Appointment::factory()->create(['patient_id' => $otherPatient->id]);
    $otherConsultation = Consultation::factory()->create(['appointment_id' => $otherAppointment->id]);
    $otherPrescription = Prescription::factory()->create(['consultation_id' => $otherConsultation->id]);
    $otherItem = PrescriptionItem::factory()->create([
        'prescription_id' => $otherPrescription->id,
        'medicine_name' => 'Another patient medicine',
    ]);
    MedicationSchedule::factory()->create(['prescription_item_id' => $otherItem->id]);

    $context = app(PatientAssistantRepositoryInterface::class)->clinicContextFor($user);

    expect($context)
        ->toContain('Patient medicine')
        ->toContain('08:30:00')
        ->toContain($doctor->user->name)
        ->not->toContain('Another patient medicine');
});
