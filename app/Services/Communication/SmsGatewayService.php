<?php

namespace App\Services\Communication;

use App\Enums\ReminderKind;
use App\Models\Reminder;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Infrastructure adapter for outgoing SMS delivery.
 *
 * Logs messages locally in non-gateway environments and produces a deterministic
 * provider reference; ready to swap in a vendor HTTP client when credentials
 * are configured.
 */
class SmsGatewayService
{
    /**
     * @return array{success: bool, provider_reference: string|null, error_message: string|null}
     */
    public function send(Reminder $reminder, string $recipient, string $message): array
    {
        $normalized = trim($recipient);

        if ($normalized === '') {
            return [
                'success' => false,
                'provider_reference' => null,
                'error_message' => __('Recipient phone number is empty.'),
            ];
        }

        $reference = 'SMS-'.strtoupper(Str::random(10));

        Log::info('LabClinic SMS reminder dispatched', [
            'reminder_id' => $reminder->id,
            'kind' => $reminder->kind->value,
            'recipient' => $normalized,
            'provider_reference' => $reference,
            'message' => $message,
        ]);

        return [
            'success' => true,
            'provider_reference' => $reference,
            'error_message' => null,
        ];
    }

    public function buildMessage(Reminder $reminder): string
    {
        $patientName = $reminder->patient->name;

        return match ($reminder->kind) {
            ReminderKind::APPOINTMENT_VISIT => __(
                'Hello :name, reminder for your upcoming clinic visit on :time.',
                [
                    'name' => $patientName,
                    'time' => $reminder->send_at->format('Y-m-d H:i'),
                ],
            ),
            ReminderKind::FOLLOW_UP => __(
                'Hello :name, please remember your scheduled follow-up visit.',
                ['name' => $patientName],
            ),
            ReminderKind::MEDICATION => __(
                'Hello :name, it is time for your scheduled medication (:medicine).',
                [
                    'name' => $patientName,
                    'medicine' => $reminder->medicationTime?->schedule->prescriptionItem->medicine_name ?? __('medication'),
                ],
            ),
        };
    }
}
