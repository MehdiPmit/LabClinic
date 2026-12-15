<?php

use App\DTOs\Patient\PatientMatchReviewDTO;
use App\DTOs\Patient\PatientMatchReviewFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\PatientMatchDecision;
use App\Models\Patient;
use App\Models\PatientMatchReview;
use App\Repositories\Contracts\PatientMatchReviewRepositoryInterface;
use App\Services\Audit\AuditLogService;
use App\Services\Patient\PatientMatchReviewService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    $this->repository = Mockery::mock(PatientMatchReviewRepositoryInterface::class);
    $this->audit = Mockery::mock(AuditLogService::class);
    $this->audit->shouldReceive('record')->byDefault();
    $this->service = new PatientMatchReviewService($this->repository, $this->audit);
});

afterEach(function () {
    Mockery::close();
});

test('paginate delegates to repository with relations', function () {
    $filters = new PatientMatchReviewFilterDTO(perPage: 15);
    $paginator = Mockery::mock(LengthAwarePaginator::class);

    $this->repository->shouldReceive('paginate')
        ->once()
        ->with($filters, 15, ['patient', 'candidate', 'reviewer'])
        ->andReturn($paginator);

    expect($this->service->paginate($filters))->toBe($paginator);
});

test('create rejects matching a patient with themselves', function () {
    $this->repository->shouldReceive('create')->never();

    expect(fn () => $this->service->create(new PatientMatchReviewDTO(
        patientId: 5,
        candidateId: 5,
        decision: PatientMatchDecision::SAME_PATIENT,
    )))->toThrow(InvalidArgumentException::class);
});

test('create persists review with authenticated reviewer and records audit event', function () {
    $actor = admin();
    $this->actingAs($actor);

    $patient = Patient::factory()->create();
    $candidate = Patient::factory()->create();
    $review = PatientMatchReview::factory()->create([
        'patient_id' => $patient->id,
        'candidate_id' => $candidate->id,
        'decision' => PatientMatchDecision::DIFFERENT_PERSON,
        'reviewed_by' => $actor->id,
    ]);

    $this->repository->shouldReceive('create')
        ->once()
        ->with([
            'patient_id' => $patient->id,
            'candidate_id' => $candidate->id,
            'decision' => PatientMatchDecision::DIFFERENT_PERSON->value,
            'reviewed_by' => $actor->id,
        ])
        ->andReturn($review);

    $this->audit->shouldReceive('record')
        ->once()
        ->with(
            AuditEvent::PATIENT_MATCH_REVIEWED,
            $review,
            [
                'patient_id' => $patient->id,
                'candidate_id' => $candidate->id,
                'decision' => PatientMatchDecision::DIFFERENT_PERSON->value,
            ],
            $actor,
            AuditLogName::DOMAIN,
        );

    $result = $this->service->create(new PatientMatchReviewDTO(
        patientId: $patient->id,
        candidateId: $candidate->id,
        decision: PatientMatchDecision::DIFFERENT_PERSON,
    ));

    expect($result->id)->toBe($review->id);
});

test('update updates decision and records audit event', function () {
    $actor = admin();
    $this->actingAs($actor);

    $review = PatientMatchReview::factory()->create([
        'decision' => PatientMatchDecision::DIFFERENT_PERSON,
    ]);

    $this->repository->shouldReceive('update')
        ->once()
        ->with($review, [
            'decision' => PatientMatchDecision::SAME_PATIENT->value,
            'reviewed_by' => $actor->id,
        ])
        ->andReturn($review);

    $this->audit->shouldReceive('record')
        ->once()
        ->with(
            AuditEvent::PATIENT_MATCH_REVIEWED,
            $review,
            Mockery::on(fn (array $props): bool => $props['from'] === 'different_person'
                && $props['to'] === 'same_patient'),
            $actor,
            AuditLogName::DOMAIN,
        );

    $this->service->update($review, new PatientMatchReviewDTO(
        patientId: $review->patient_id,
        candidateId: $review->candidate_id,
        decision: PatientMatchDecision::SAME_PATIENT,
    ));
});

test('delete delegates to repository', function () {
    $review = PatientMatchReview::factory()->make(['id' => 9]);

    $this->repository->shouldReceive('delete')
        ->once()
        ->with($review)
        ->andReturnTrue();

    expect($this->service->delete($review))->toBeTrue();
});
