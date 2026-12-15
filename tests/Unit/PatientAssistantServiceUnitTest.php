<?php

use App\DTOs\Assistant\PatientAssistantQuestionDTO;
use App\Enums\AssistantMode;
use App\Enums\PatientAssistantMessageRole;
use App\Models\PatientAssistantConversation;
use App\Models\PatientAssistantMessage;
use App\Models\User;
use App\Repositories\Contracts\PatientAssistantRepositoryInterface;
use App\Services\Assistant\PatientAssistantResponder;
use App\Services\Assistant\PatientAssistantService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Laravel\Ai\Messages\Message;
use Mockery;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    DB::shouldReceive('transaction')->andReturnUsing(fn ($callback) => $callback());
    config(['ai.providers.groq.key' => 'test-groq-key']);

    $this->repository = Mockery::mock(PatientAssistantRepositoryInterface::class);
    $this->responder = Mockery::mock(PatientAssistantResponder::class);
    $this->service = new PatientAssistantService($this->repository, $this->responder);
});

test('it persists a patient question and the Groq response with clinic context', function () {
    $user = User::factory()->create();
    $conversation = new PatientAssistantConversation(['user_id' => $user->id]);
    $history = new Collection([
        new PatientAssistantMessage([
            'role' => PatientAssistantMessageRole::ASSISTANT,
            'content' => 'Welcome.',
        ]),
    ]);

    $this->repository->shouldReceive('clinicContextFor')
        ->once()
        ->with($user)
        ->andReturn('Doctor schedule and medication schedule');
    $this->repository->shouldReceive('findForUser')
        ->once()
        ->with($user)
        ->andReturn($conversation);
    $this->repository->shouldReceive('recentMessages')
        ->once()
        ->with($conversation)
        ->andReturn($history);
    $this->repository->shouldReceive('createMessage')
        ->once()
        ->with($conversation, PatientAssistantMessageRole::USER, 'When should I take my medicine?')
        ->andReturn(new PatientAssistantMessage);
    $this->repository->shouldReceive('createMessage')
        ->once()
        ->with($conversation, PatientAssistantMessageRole::ASSISTANT, 'Follow the schedule on your prescription.')
        ->andReturn(new PatientAssistantMessage);
    $this->responder->shouldReceive('respond')
        ->once()
        ->with(
            'When should I take my medicine?',
            'Doctor schedule and medication schedule',
            Mockery::on(fn (array $messages): bool => count($messages) === 1
                && $messages[0] instanceof Message
                && $messages[0]->content === 'Welcome.'),
            AssistantMode::PATIENT,
        )
        ->andReturn('Follow the schedule on your prescription.');

    $this->service->send($user, new PatientAssistantQuestionDTO('When should I take my medicine?'));
});

test('it uses admin mode when an administrator sends a question', function () {
    $user = admin();
    $conversation = new PatientAssistantConversation(['user_id' => $user->id]);

    expect($this->service->modeFor($user))->toBe(AssistantMode::ADMIN);

    $this->repository->shouldReceive('clinicContextFor')
        ->once()
        ->with($user)
        ->andReturn('Full live clinic operational snapshot');
    $this->repository->shouldReceive('findForUser')
        ->once()
        ->with($user)
        ->andReturnNull();
    $this->repository->shouldReceive('getOrCreateForUser')
        ->once()
        ->with($user)
        ->andReturn($conversation);
    $this->repository->shouldReceive('createMessage')
        ->twice()
        ->andReturn(new PatientAssistantMessage);
    $this->responder->shouldReceive('respond')
        ->once()
        ->with(
            'Summarize clinic billing and rooms',
            'Full live clinic operational snapshot',
            [],
            AssistantMode::ADMIN,
        )
        ->andReturn('### Clinic Summary');

    $this->service->send($user, new PatientAssistantQuestionDTO('Summarize clinic billing and rooms'));
});

test('it can respond without patient medication context for an unlinked account', function () {
    $user = User::factory()->create();
    $conversation = new PatientAssistantConversation(['user_id' => $user->id]);

    $this->repository->shouldReceive('clinicContextFor')
        ->once()
        ->with($user)
        ->andReturn('Clinic schedules only. No personal medication information is available.');
    $this->repository->shouldReceive('findForUser')
        ->once()
        ->with($user)
        ->andReturnNull();
    $this->repository->shouldReceive('getOrCreateForUser')
        ->once()
        ->with($user)
        ->andReturn($conversation);
    $this->repository->shouldReceive('createMessage')
        ->twice()
        ->andReturn(new PatientAssistantMessage);
    $this->responder->shouldReceive('respond')
        ->once()
        ->with(
            'What are the clinic fees?',
            'Clinic schedules only. No personal medication information is available.',
            [],
            AssistantMode::PATIENT,
        )
        ->andReturn('Please check with the clinic for current fees.');

    $this->service->send($user, new PatientAssistantQuestionDTO('What are the clinic fees?'));
});

test('it rejects sending before persisting when Groq is not configured', function () {
    config(['ai.providers.groq.key' => null]);
    $user = User::factory()->create();

    $this->repository->shouldNotReceive('clinicContextFor');
    $this->repository->shouldNotReceive('getOrCreateForUser');
    $this->responder->shouldNotReceive('respond');

    expect(fn () => $this->service->send($user, new PatientAssistantQuestionDTO('Question')))
        ->toThrow(
            ValidationException::class,
            'The clinic AI assistant is not configured. Please contact the administrator.',
        );
});
