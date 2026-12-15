<?php

use App\Enums\AuditEvent;
use App\Enums\PatientMatchDecision;
use App\Models\AuditActivity;
use App\Models\Patient;
use App\Models\PatientMatchReview;
use Inertia\Testing\AssertableInertia as Assert;

test('lists patient match reviews for authorized users', function () {
    PatientMatchReview::factory()->count(2)->create();

    $this->actingAs(admin())
        ->get(route('patient-match-reviews.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('patients/match-reviews')
            ->has('reviews.data', 2)
            ->has('decisions'));
});

test('forbids members from viewing patient match reviews', function () {
    $this->actingAs(member())
        ->get(route('patient-match-reviews.index'))
        ->assertForbidden();
});

test('records a match review decision and writes an audit event', function () {
    $actor = admin();
    $patient = Patient::factory()->create();
    $candidate = Patient::factory()->create();

    $this->actingAs($actor)
        ->from(route('patients.index'))
        ->post(route('patient-match-reviews.store'), [
            'patient_id' => $patient->id,
            'candidate_id' => $candidate->id,
            'decision' => PatientMatchDecision::DIFFERENT_PERSON->value,
        ])
        ->assertRedirect(route('patients.index'));

    $review = PatientMatchReview::query()
        ->where('patient_id', $patient->id)
        ->where('candidate_id', $candidate->id)
        ->firstOrFail();

    expect($review->decision)->toBe(PatientMatchDecision::DIFFERENT_PERSON)
        ->and($review->reviewed_by)->toBe($actor->id);

    $audit = AuditActivity::query()
        ->where('event', AuditEvent::PATIENT_MATCH_REVIEWED->value)
        ->where('subject_id', $review->id)
        ->first();

    expect($audit)->not->toBeNull()
        ->and($audit->log_name)->toBe('domain')
        ->and($audit->causer_id)->toBe($actor->id);
});

test('rejects self-matching patient review payloads', function () {
    $patient = Patient::factory()->create();

    $this->actingAs(admin())
        ->post(route('patient-match-reviews.store'), [
            'patient_id' => $patient->id,
            'candidate_id' => $patient->id,
            'decision' => PatientMatchDecision::SAME_PATIENT->value,
        ])
        ->assertSessionHasErrors(['patient_id', 'candidate_id']);
});

test('updates a match review decision', function () {
    $review = PatientMatchReview::factory()->create([
        'decision' => PatientMatchDecision::DIFFERENT_PERSON,
    ]);

    $this->actingAs(admin())
        ->from(route('patient-match-reviews.index'))
        ->patch(route('patient-match-reviews.update', $review), [
            'decision' => PatientMatchDecision::SAME_PATIENT->value,
        ])
        ->assertRedirect(route('patient-match-reviews.index'));

    expect($review->fresh()->decision)->toBe(PatientMatchDecision::SAME_PATIENT);
});

test('deletes a match review record', function () {
    $review = PatientMatchReview::factory()->create();

    $this->actingAs(admin())
        ->from(route('patient-match-reviews.index'))
        ->delete(route('patient-match-reviews.destroy', $review))
        ->assertRedirect(route('patient-match-reviews.index'));

    $this->assertDatabaseMissing('patient_match_reviews', ['id' => $review->id]);
});
