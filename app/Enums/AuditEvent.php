<?php

namespace App\Enums;

enum AuditEvent: string
{
    case CREATED = 'created';
    case UPDATED = 'updated';
    case DELETED = 'deleted';
    case RESTORED = 'restored';

    case LOGIN = 'login';
    case LOGOUT = 'logout';
    case LOGIN_FAILED = 'login_failed';
    case LOCKOUT = 'lockout';
    case PASSWORD_RESET = 'password_reset';
    case PASSWORD_UPDATED = 'password_updated';
    case EMAIL_VERIFIED = 'email_verified';
    case TWO_FACTOR_ENABLED = 'two_factor_enabled';
    case TWO_FACTOR_DISABLED = 'two_factor_disabled';
    case TWO_FACTOR_FAILED = 'two_factor_failed';

    case ROLE_ASSIGNED = 'role_assigned';
    case PERMISSION_GRANTED = 'permission_granted';
    case PERMISSION_REVOKED = 'permission_revoked';

    case USER_SUSPENDED = 'user_suspended';
    case USER_REACTIVATED = 'user_reactivated';

    case SETTING_UPDATED = 'setting_updated';
    case NOTIFICATION_PREFERENCES_UPDATED = 'notification_preferences_updated';
    case STORAGE_UPDATED = 'storage_updated';

    case AVATAR_UPDATED = 'avatar_updated';
    case AVATAR_REMOVED = 'avatar_removed';

    case EXPORT_COMPLETED = 'export_completed';
    case EXPORT_FAILED = 'export_failed';
    case IMPORT_COMPLETED = 'import_completed';
    case IMPORT_FAILED = 'import_failed';
    case PROCESSING_CANCELLED = 'processing_cancelled';

    case BACKUP_TRIGGERED = 'backup_triggered';
    case BACKUP_COMPLETED = 'backup_completed';
    case BACKUP_FAILED = 'backup_failed';

    case PATIENT_MATCH_REVIEWED = 'patient_match_reviewed';
    case APPOINTMENT_STATUS_CHANGED = 'appointment_status_changed';
    case CONSULTATION_COMPLETED = 'consultation_completed';
    case PRESCRIPTION_ISSUED = 'prescription_issued';
    case PRESCRIPTION_SHARED = 'prescription_shared';
    case MEDICATION_SCHEDULE_CREATED = 'medication_schedule_created';
    case REMINDER_DISPATCHED = 'reminder_dispatched';
    case SMS_ATTEMPT_RECORDED = 'sms_attempt_recorded';
    case QR_CODE_ISSUED = 'qr_code_issued';
    case QR_CODE_REVOKED = 'qr_code_revoked';
    case FEEDBACK_REVIEWED = 'feedback_reviewed';
    case DOCTOR_REVIEW_MODERATED = 'doctor_review_moderated';
    case COMPLAINT_HANDLED = 'complaint_handled';
    case CLINIC_SETTINGS_UPDATED = 'clinic_settings_updated';
    case ROOM_BOOKING_STATUS_CHANGED = 'room_booking_status_changed';
    case BILL_CANCELLED = 'bill_cancelled';
    case PAYMENT_RECEIVED = 'payment_received';
    case REFUND_PROCESSED = 'refund_processed';

    public function label(): string
    {
        return match ($this) {
            self::CREATED => 'Created',
            self::UPDATED => 'Updated',
            self::DELETED => 'Deleted',
            self::RESTORED => 'Restored',
            self::LOGIN => 'Login',
            self::LOGOUT => 'Logout',
            self::LOGIN_FAILED => 'Failed login',
            self::LOCKOUT => 'Login locked out',
            self::PASSWORD_RESET => 'Password reset',
            self::PASSWORD_UPDATED => 'Password updated',
            self::EMAIL_VERIFIED => 'Email verified',
            self::TWO_FACTOR_ENABLED => 'Two-factor enabled',
            self::TWO_FACTOR_DISABLED => 'Two-factor disabled',
            self::TWO_FACTOR_FAILED => 'Two-factor failed',
            self::ROLE_ASSIGNED => 'Role assigned',
            self::PERMISSION_GRANTED => 'Permission granted',
            self::PERMISSION_REVOKED => 'Permission revoked',
            self::USER_SUSPENDED => 'User suspended',
            self::USER_REACTIVATED => 'User reactivated',
            self::SETTING_UPDATED => 'Setting updated',
            self::NOTIFICATION_PREFERENCES_UPDATED => 'Notification preferences updated',
            self::STORAGE_UPDATED => 'Remote storage updated',

            self::AVATAR_UPDATED => 'Avatar updated',
            self::AVATAR_REMOVED => 'Avatar removed',
            self::EXPORT_COMPLETED => 'Export completed',
            self::EXPORT_FAILED => 'Export failed',
            self::IMPORT_COMPLETED => 'Import completed',
            self::IMPORT_FAILED => 'Import failed',
            self::PROCESSING_CANCELLED => 'Processing cancelled',
            self::BACKUP_TRIGGERED => 'Backup triggered',
            self::BACKUP_COMPLETED => 'Backup completed',
            self::BACKUP_FAILED => 'Backup failed',
            self::PATIENT_MATCH_REVIEWED => 'Patient match reviewed',
            self::APPOINTMENT_STATUS_CHANGED => 'Appointment status changed',
            self::CONSULTATION_COMPLETED => 'Consultation completed',
            self::PRESCRIPTION_ISSUED => 'Prescription issued',
            self::PRESCRIPTION_SHARED => 'Prescription shared',
            self::MEDICATION_SCHEDULE_CREATED => 'Medication schedule created',
            self::REMINDER_DISPATCHED => 'Reminder dispatched',
            self::SMS_ATTEMPT_RECORDED => 'SMS attempt recorded',
            self::QR_CODE_ISSUED => 'QR code issued',
            self::QR_CODE_REVOKED => 'QR code revoked',
            self::FEEDBACK_REVIEWED => 'Feedback reviewed',
            self::DOCTOR_REVIEW_MODERATED => 'Doctor review moderated',
            self::COMPLAINT_HANDLED => 'Complaint handled',
            self::CLINIC_SETTINGS_UPDATED => 'Clinic settings updated',
            self::ROOM_BOOKING_STATUS_CHANGED => 'Room booking status changed',
            self::BILL_CANCELLED => 'Bill cancelled',
            self::PAYMENT_RECEIVED => 'Payment received',
            self::REFUND_PROCESSED => 'Refund processed',
        };
    }

    public function isModelEvent(): bool
    {
        return match ($this) {
            self::CREATED, self::UPDATED, self::DELETED, self::RESTORED => true,
            default => false,
        };
    }
}
