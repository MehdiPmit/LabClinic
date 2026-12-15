<?php

namespace App\Http\Controllers\Reminder;

use App\DTOs\Reminder\ReminderDTO;
use App\DTOs\Reminder\ReminderFilterDTO;
use App\DTOs\Reminder\SmsAttemptFilterDTO;
use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use App\Enums\SmsAttemptStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Reminder\StoreReminderRequest;
use App\Http\Requests\Reminder\UpdateReminderRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Clinical\FollowUpResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\Reminder\ReminderResource;
use App\Http\Resources\Reminder\SmsAttemptResource;
use App\Models\Reminder;
use App\Services\Appointment\AppointmentService;
use App\Services\Clinical\FollowUpService;
use App\Services\Patient\PatientService;
use App\Services\Reminder\ReminderService;
use App\Services\Reminder\SmsAttemptService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ReminderController extends Controller
{
    public function __construct(
        private readonly ReminderService $reminders,
        private readonly SmsAttemptService $smsAttempts,
        private readonly PatientService $patients,
        private readonly AppointmentService $appointments,
        private readonly FollowUpService $followUps,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Reminder::class);

        return Inertia::render('reminders/index', [
            'reminders' => ReminderResource::collection(
                $this->reminders->paginate(ReminderFilterDTO::fromRequest($request)),
            ),
            'smsAttempts' => SmsAttemptResource::collection(
                $this->smsAttempts->paginate(SmsAttemptFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'kind' => $request->input('kind'),
                'status' => $request->input('status'),
                'sms_status' => $request->input('sms_status'),
                'tab' => $request->input('tab', 'reminders'),
                'order_by' => $request->input('order_by', 'send_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'kinds' => $this->kindOptions(),
            'statuses' => $this->statusOptions(),
            'smsStatuses' => $this->smsStatusOptions(),
            'patients' => PatientResource::collection($this->patients->listAll())->resolve(),
            'appointments' => AppointmentResource::collection($this->appointments->listForSelect())->resolve(),
            'followUps' => FollowUpResource::collection($this->followUps->listForSelect())->resolve(),
        ]);
    }

    public function store(StoreReminderRequest $request): RedirectResponse
    {
        Gate::authorize('create', Reminder::class);

        $this->reminders->create(ReminderDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Reminder scheduled.'),
        ]);

        return to_route('reminders.index');
    }

    public function update(UpdateReminderRequest $request, Reminder $reminder): RedirectResponse
    {
        Gate::authorize('update', $reminder);

        $this->reminders->update($reminder, ReminderDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Reminder updated.'),
        ]);

        return to_route('reminders.index');
    }

    public function destroy(Reminder $reminder): RedirectResponse
    {
        Gate::authorize('delete', $reminder);

        $this->reminders->delete($reminder);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Reminder deleted.'),
        ]);

        return to_route('reminders.index');
    }

    public function generate(): RedirectResponse
    {
        Gate::authorize('dispatch', Reminder::class);

        $count = $this->reminders->generateUpcoming();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $count > 0
                ? __('Generated :count upcoming reminder(s).', ['count' => $count])
                : __('All upcoming reminders are already scheduled.'),
        ]);

        return to_route('reminders.index');
    }

    public function dispatchDue(): RedirectResponse
    {
        Gate::authorize('dispatch', Reminder::class);

        $stats = $this->reminders->dispatchDue();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Dispatched :processed reminder(s): :sent sent, :skipped skipped, :failed failed.', $stats),
        ]);

        return to_route('reminders.index');
    }

    public function dispatchOne(Reminder $reminder): RedirectResponse
    {
        Gate::authorize('dispatch', $reminder);

        $updated = $this->reminders->dispatchReminder($reminder);

        Inertia::flash('toast', [
            'type' => $updated->status === ReminderStatus::FAILED ? 'error' : 'success',
            'message' => __('Reminder processed (:status).', ['status' => $updated->status->label()]),
        ]);

        return to_route('reminders.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function kindOptions(): array
    {
        return array_map(
            fn (ReminderKind $kind): array => [
                'value' => $kind->value,
                'label' => $kind->label(),
            ],
            ReminderKind::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (ReminderStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            ReminderStatus::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function smsStatusOptions(): array
    {
        return array_map(
            fn (SmsAttemptStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            SmsAttemptStatus::cases(),
        );
    }
}
