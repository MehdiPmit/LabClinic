<?php

use App\DTOs\Patient\PatientDTO;
use App\DTOs\Patient\PatientFilterDTO;
use App\Enums\BloodGroup;
use App\Models\Patient;
use App\Repositories\Contracts\PatientRepositoryInterface;
use App\Services\Patient\PatientService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    $this->repository = Mockery::mock(PatientRepositoryInterface::class);
    $this->service = new PatientService($this->repository);
});

afterEach(function () {
    Mockery::close();
});

test('paginate delegates to repository with relations', function () {
    $filters = new PatientFilterDTO(search: 'John', perPage: 20);
    $paginator = Mockery::mock(LengthAwarePaginator::class);

    $this->repository->shouldReceive('paginate')
        ->once()
        ->with($filters, 20, [
            'user',
            'creator',
            'matchReviews.candidate',
            'matchReviews.reviewer',
        ])
        ->andReturn($paginator);

    expect($this->service->paginate($filters))->toBe($paginator);
});

test('find delegates to repository with relations', function () {
    $patient = Patient::factory()->make(['id' => 10]);

    $this->repository->shouldReceive('findById')
        ->once()
        ->with(10, [
            'user',
            'creator',
            'matchReviews.candidate',
            'matchReviews.reviewer',
        ])
        ->andReturn($patient);

    expect($this->service->find(10))->toBe($patient);
});

test('findPotentialMatches delegates to repository', function () {
    $matches = new Collection([Patient::factory()->make()]);

    $this->repository->shouldReceive('findPotentialMatches')
        ->once()
        ->with('01711000000', 'Jane', 5)
        ->andReturn($matches);

    expect($this->service->findPotentialMatches('01711000000', 'Jane', 5))->toBe($matches);
});

test('create generates patient number when omitted and sets created_by from auth', function () {
    $actor = admin();
    $this->actingAs($actor);

    $patient = Patient::factory()->make([
        'patient_no' => 'PAT-000001',
        'name' => 'Jane Doe',
        'phone' => '01711000000',
        'created_by' => $actor->id,
    ]);

    $this->repository->shouldReceive('nextPatientNumber')
        ->once()
        ->andReturn('PAT-000001');

    $this->repository->shouldReceive('create')
        ->once()
        ->with(Mockery::on(fn (array $data): bool => $data['patient_no'] === 'PAT-000001'
            && $data['name'] === 'Jane Doe'
            && $data['phone'] === '01711000000'
            && $data['blood_group'] === 'O+'
            && $data['created_by'] === $actor->id))
        ->andReturn($patient);

    $result = $this->service->create(new PatientDTO(
        name: 'Jane Doe',
        phone: '01711000000',
        bloodGroup: BloodGroup::O_POSITIVE,
    ));

    expect($result)->toBe($patient);
});

test('create uses explicit patient number when provided', function () {
    $actor = admin();
    $this->actingAs($actor);

    $patient = Patient::factory()->make(['patient_no' => 'CUSTOM-99']);

    $this->repository->shouldReceive('nextPatientNumber')->never();
    $this->repository->shouldReceive('create')
        ->once()
        ->with(Mockery::on(fn (array $data): bool => $data['patient_no'] === 'CUSTOM-99'
            && $data['created_by'] === $actor->id))
        ->andReturn($patient);

    expect($this->service->create(new PatientDTO(
        name: 'John Doe',
        phone: '01711000001',
        patientNo: 'CUSTOM-99',
    )))->toBe($patient);
});

test('update preserves existing patient_no when dto omits it', function () {
    $patient = Patient::factory()->create(['patient_no' => 'PAT-000123']);

    $this->repository->shouldReceive('update')
        ->once()
        ->with($patient, Mockery::on(fn (array $data): bool => $data['patient_no'] === 'PAT-000123'
            && $data['name'] === 'Updated Name'))
        ->andReturn($patient);

    $this->service->update($patient, new PatientDTO(
        name: 'Updated Name',
        phone: $patient->phone,
    ));
});

test('delete delegates to repository', function () {
    $patient = Patient::factory()->make(['id' => 1]);

    $this->repository->shouldReceive('delete')
        ->once()
        ->with($patient)
        ->andReturnTrue();

    expect($this->service->delete($patient))->toBeTrue();
});
