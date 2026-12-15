<?php

namespace App\Http\Resources\AuditLog;

use App\Models\Appointment;
use App\Models\AuditActivity;
use App\Models\Bed;
use App\Models\Bill;
use App\Models\ClinicSetting;
use App\Models\Complaint;
use App\Models\Consultation;
use App\Models\DataProcessingJob;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\DoctorReview;
use App\Models\Feedback;
use App\Models\MedicationSchedule;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientMatchReview;
use App\Models\PatientReport;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\QrCode;
use App\Models\Refund;
use App\Models\Reminder;
use App\Models\Role;
use App\Models\Room;
use App\Models\RoomBooking;
use App\Models\RoomType;
use App\Models\Service;
use App\Models\Upload;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AuditActivity
 */
class AuditLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'description' => $this->description,
            'event' => $this->event,
            'channel' => $this->log_name,
            'subject' => $this->whenLoaded('subject', fn (): ?array => $this->subjectPayload()),
            'causer' => $this->whenLoaded('causer', fn (): ?array => $this->causerPayload()),
            'properties' => $this->presentableProperties(),
            'attribute_changes' => $this->attribute_changes?->toArray(),
            'correlation_id' => $this->getProperty('correlation_id'),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function subjectPayload(): ?array
    {
        $subject = $this->subject;

        if ($subject === null) {
            return null;
        }

        return [
            'type' => $subject->getMorphClass(),
            'id' => $subject->getKey(),
            'label' => $this->subjectLabel($subject),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function causerPayload(): ?array
    {
        $causer = $this->causer;

        if (! $causer instanceof User) {
            return null;
        }

        return [
            'id' => $causer->id,
            'name' => $causer->name,
            'email' => $causer->email,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function presentableProperties(): array
    {
        $properties = $this->properties?->toArray() ?? [];

        unset($properties['url'], $properties['method']);

        return $properties;
    }

    private function subjectLabel(mixed $subject): string
    {
        if ($subject instanceof User) {
            return $subject->email;
        }

        if ($subject instanceof Role) {
            return $subject->name;
        }

        if ($subject instanceof Upload) {
            return $subject->name ?? (string) $subject->file_name;
        }

        if ($subject instanceof DataProcessingJob) {
            return $subject->displayName();
        }

        if ($subject instanceof Patient) {
            return "{$subject->patient_no} · {$subject->name}";
        }

        if ($subject instanceof PatientMatchReview) {
            return "#{$subject->id} ({$subject->decision->value})";
        }

        if ($subject instanceof Department || $subject instanceof Medicine || $subject instanceof RoomType || $subject instanceof Service) {
            return $subject->name;
        }

        if ($subject instanceof Doctor) {
            return $subject->registration_no ?? "Doctor #{$subject->id}";
        }

        if ($subject instanceof Appointment) {
            return "Appointment #{$subject->id} ({$subject->status->value})";
        }

        if ($subject instanceof Consultation) {
            return "Consultation #{$subject->id}";
        }

        if ($subject instanceof Prescription) {
            return $subject->prescription_no;
        }

        if ($subject instanceof MedicationSchedule) {
            return "Medication Schedule #{$subject->id}";
        }

        if ($subject instanceof PatientReport) {
            return $subject->title;
        }

        if ($subject instanceof Room) {
            return $subject->room_no;
        }

        if ($subject instanceof Bed) {
            return $subject->bed_no;
        }

        if ($subject instanceof RoomBooking) {
            return "Booking #{$subject->id} ({$subject->status->value})";
        }

        if ($subject instanceof Bill) {
            return $subject->bill_no;
        }

        if ($subject instanceof Payment) {
            return $subject->receipt_no;
        }

        if ($subject instanceof Refund) {
            return "Refund #{$subject->id}";
        }

        if ($subject instanceof Reminder) {
            return "Reminder #{$subject->id} ({$subject->kind->value})";
        }

        if ($subject instanceof QrCode) {
            return "QR #{$subject->id}";
        }

        if ($subject instanceof Feedback) {
            return "Feedback #{$subject->id} ({$subject->rating}★)";
        }

        if ($subject instanceof DoctorReview) {
            return "Review #{$subject->id} ({$subject->status->value})";
        }

        if ($subject instanceof Complaint) {
            return "Complaint #{$subject->id} ({$subject->status->value})";
        }

        if ($subject instanceof ClinicSetting) {
            return $subject->clinic_name;
        }

        return (string) ($subject->getKey() ?? '');
    }
}
