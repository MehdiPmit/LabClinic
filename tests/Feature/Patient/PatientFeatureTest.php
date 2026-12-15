<?php

use App\Enums\BloodGroup;
use App\Models\AuditActivity;
use App\Models\Patient;
use Illuminate\Support\Facades\Gate;
use Inertia\Testing\AssertableInertia as Assert;

test('lists patients for those allowed to view all', function () {
    Patient::factory()->count(2)->create();

    $this->actingAs(admin())
        ->get(route('patients.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('patients.data', 2)
            ->has('bloodGroups')
            ->has('decisions')
            ->has('users'));
});

test('forbids members from listing all patients', function () {
    $this->actingAs(member())
        ->get(route('patients.index'))
        ->assertForbidden();
});

test('member with patient.view can view only their own patient record', function () {
    $member = member();
    $ownPatient = Patient::factory()->withUser($member)->create();
    $otherPatient = Patient::factory()->create();

    expect(Gate::forUser($member)->allows('view', $ownPatient))->toBeTrue()
        ->and(Gate::forUser($member)->allows('view', $otherPatient))->toBeFalse();
});

test('creates a patient with auto-generated patient_no and audit log', function () {
    $actor = admin();

    $this->actingAs($actor)
        ->post(route('patients.store'), [
            'name' => 'Rahim Uddin',
            'phone' => '01711223344',
            'birth_date' => '1992-05-10',
            'reported_age' => 34,
            'address' => 'Dhaka',
            'blood_group' => BloodGroup::B_POSITIVE->value,
            'health_notes' => 'No known allergies',
        ])
        ->assertRedirect(route('patients.index'));

    $patient = Patient::query()->where('phone', '01711223344')->firstOrFail();

    expect($patient->name)->toBe('Rahim Uddin')
        ->and($patient->patient_no)->toStartWith('PAT-')
        ->and($patient->blood_group)->toBe(BloodGroup::B_POSITIVE)
        ->and($patient->created_by)->toBe($actor->id);

    $audit = AuditActivity::query()
        ->where('description', 'Patient created')
        ->where('subject_id', $patient->id)
        ->first();

    expect($audit)->not->toBeNull()
        ->and($audit->log_name)->toBe('domain');
});

test('detects potential duplicate patients by phone or similar name', function () {
    Patient::factory()->create([
        'name' => 'Karim Ahmed',
        'phone' => '01812345678',
    ]);

    Patient::factory()->create([
        'name' => 'Unrelated Person',
        'phone' => '01999999999',
    ]);

    $this->actingAs(admin())
        ->get(route('patients.index', [
            'match_phone' => '01812345678',
            'match_name' => 'Karim',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/index')
            ->has('potentialMatches', 1)
            ->where('potentialMatches.0.name', 'Karim Ahmed'));
});

test('validates patient store payload', function () {
    $this->actingAs(admin())
        ->post(route('patients.store'), [
            'name' => '',
            'phone' => '',
            'blood_group' => 'INVALID',
        ])
        ->assertSessionHasErrors(['name', 'phone', 'blood_group']);
});

test('updates a patient record', function () {
    $patient = Patient::factory()->create([
        'name' => 'Old Name',
        'phone' => '01700000001',
    ]);

    $this->actingAs(admin())
        ->patch(route('patients.update', $patient), [
            'patient_no' => $patient->patient_no,
            'name' => 'New Name',
            'phone' => '01700000002',
            'blood_group' => BloodGroup::O_NEGATIVE->value,
        ])
        ->assertRedirect(route('patients.index'));

    $patient->refresh();

    expect($patient->name)->toBe('New Name')
        ->and($patient->phone)->toBe('01700000002')
        ->and($patient->blood_group)->toBe(BloodGroup::O_NEGATIVE);
});

test('deletes a patient record', function () {
    $patient = Patient::factory()->create();

    $this->actingAs(admin())
        ->delete(route('patients.destroy', $patient))
        ->assertRedirect(route('patients.index'));

    $this->assertDatabaseMissing('patients', ['id' => $patient->id]);
});
