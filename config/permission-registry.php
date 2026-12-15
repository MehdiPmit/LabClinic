<?php

/*
|--------------------------------------------------------------------------
| Permission Registry
|--------------------------------------------------------------------------
|
| Every module declares its permissions here. `App\Registry\PermissionRegistry`
| reads this config to seed permissions and to sync new ones via
| `php artisan permission:sync`.
|
| Each permission supports:
|   name         (required) unique permission name, `{module}.{action}`
|   group        (required) grouping key, used in the UI
|   description  (required) human readable label
|   is_system    (optional) system-level permission, not assignable to custom roles
|
*/

return [

    'user' => [
        'permissions' => [
            ['name' => 'user.view', 'group' => 'user', 'description' => 'View user details'],
            ['name' => 'user.view.all', 'group' => 'user', 'description' => 'View all users'],
            ['name' => 'user.create', 'group' => 'user', 'description' => 'Create users'],
            ['name' => 'user.update', 'group' => 'user', 'description' => 'Update users'],
            ['name' => 'user.delete', 'group' => 'user', 'description' => 'Delete users'],
            ['name' => 'user.export', 'group' => 'user', 'description' => 'Export users'],
            ['name' => 'user.import', 'group' => 'user', 'description' => 'Import users'],
        ],
    ],

    'role' => [
        'permissions' => [
            ['name' => 'role.view', 'group' => 'role', 'description' => 'View role details', 'is_system' => true],
            ['name' => 'role.view.all', 'group' => 'role', 'description' => 'View all roles', 'is_system' => true],
            ['name' => 'role.create', 'group' => 'role', 'description' => 'Create roles', 'is_system' => true],
            ['name' => 'role.update', 'group' => 'role', 'description' => 'Update roles', 'is_system' => true],
            ['name' => 'role.delete', 'group' => 'role', 'description' => 'Delete roles', 'is_system' => true],
        ],
    ],

    'data-processing' => [
        'permissions' => [
            ['name' => 'data-processing.view', 'group' => 'data-processing', 'description' => 'Open the Data Processing Center and view own jobs'],
            ['name' => 'data-processing.view.all', 'group' => 'data-processing', 'description' => 'View every user\'s processing jobs'],
            ['name' => 'data-processing.manage', 'group' => 'data-processing', 'description' => 'Cancel, retry or duplicate any processing job'],
            ['name' => 'data-processing.delete', 'group' => 'data-processing', 'description' => 'Delete any processing job and its files'],
            ['name' => 'export.create', 'group' => 'data-processing', 'description' => 'Export any entity (global)'],
            ['name' => 'import.create', 'group' => 'data-processing', 'description' => 'Import any entity (global)'],
        ],
    ],

    'file' => [
        'permissions' => [
            ['name' => 'file.view', 'group' => 'file', 'description' => 'View files'],
            ['name' => 'file.view.all', 'group' => 'file', 'description' => 'View all files'],
            ['name' => 'file.create', 'group' => 'file', 'description' => 'Upload files'],
            ['name' => 'file.delete', 'group' => 'file', 'description' => 'Delete files'],
        ],
    ],

    'patient' => [
        'permissions' => [
            ['name' => 'patient.view', 'group' => 'patient', 'description' => 'View own patient record'],
            ['name' => 'patient.view.all', 'group' => 'patient', 'description' => 'View all patients'],
            ['name' => 'patient.create', 'group' => 'patient', 'description' => 'Create patients'],
            ['name' => 'patient.update', 'group' => 'patient', 'description' => 'Update patients'],
            ['name' => 'patient.delete', 'group' => 'patient', 'description' => 'Delete patients'],
        ],
    ],

    'patient-assistant' => [
        'permissions' => [
            ['name' => 'patient-assistant.view.all', 'group' => 'patient-assistant', 'description' => 'Review all patient assistant conversations'],
        ],
    ],

    'patient-match-review' => [
        'permissions' => [
            ['name' => 'patient-match-review.view', 'group' => 'patient-match-review', 'description' => 'View patient match reviews'],
            ['name' => 'patient-match-review.create', 'group' => 'patient-match-review', 'description' => 'Create patient match reviews'],
            ['name' => 'patient-match-review.update', 'group' => 'patient-match-review', 'description' => 'Update patient match reviews'],
            ['name' => 'patient-match-review.delete', 'group' => 'patient-match-review', 'description' => 'Delete patient match reviews'],
        ],
    ],

    'department' => [
        'permissions' => [
            ['name' => 'department.view', 'group' => 'department', 'description' => 'View departments'],
            ['name' => 'department.create', 'group' => 'department', 'description' => 'Create departments'],
            ['name' => 'department.update', 'group' => 'department', 'description' => 'Update departments'],
            ['name' => 'department.delete', 'group' => 'department', 'description' => 'Delete departments'],
        ],
    ],

    'doctor' => [
        'permissions' => [
            ['name' => 'doctor.view', 'group' => 'doctor', 'description' => 'View doctors'],
            ['name' => 'doctor.create', 'group' => 'doctor', 'description' => 'Create doctors'],
            ['name' => 'doctor.update', 'group' => 'doctor', 'description' => 'Update doctors'],
            ['name' => 'doctor.delete', 'group' => 'doctor', 'description' => 'Delete doctors'],
            ['name' => 'doctor.manage-schedule', 'group' => 'doctor', 'description' => 'Manage doctor schedules, leaves, and slots'],
        ],
    ],

    'appointment' => [
        'permissions' => [
            ['name' => 'appointment.view', 'group' => 'appointment', 'description' => 'View own appointments'],
            ['name' => 'appointment.view.all', 'group' => 'appointment', 'description' => 'View all appointments'],
            ['name' => 'appointment.create', 'group' => 'appointment', 'description' => 'Create appointments'],
            ['name' => 'appointment.update', 'group' => 'appointment', 'description' => 'Update appointments'],
            ['name' => 'appointment.delete', 'group' => 'appointment', 'description' => 'Delete appointments'],
        ],
    ],

    'consultation' => [
        'permissions' => [
            ['name' => 'consultation.view', 'group' => 'consultation', 'description' => 'View own consultations'],
            ['name' => 'consultation.view.all', 'group' => 'consultation', 'description' => 'View all consultations'],
            ['name' => 'consultation.create', 'group' => 'consultation', 'description' => 'Create consultations'],
            ['name' => 'consultation.update', 'group' => 'consultation', 'description' => 'Update consultations'],
            ['name' => 'consultation.delete', 'group' => 'consultation', 'description' => 'Delete consultations'],
        ],
    ],

    'medicine' => [
        'permissions' => [
            ['name' => 'medicine.view', 'group' => 'medicine', 'description' => 'View medicines catalog'],
            ['name' => 'medicine.create', 'group' => 'medicine', 'description' => 'Create medicines'],
            ['name' => 'medicine.update', 'group' => 'medicine', 'description' => 'Update medicines'],
            ['name' => 'medicine.delete', 'group' => 'medicine', 'description' => 'Delete medicines'],
        ],
    ],

    'prescription' => [
        'permissions' => [
            ['name' => 'prescription.view', 'group' => 'prescription', 'description' => 'View own prescriptions'],
            ['name' => 'prescription.view.all', 'group' => 'prescription', 'description' => 'View all prescriptions'],
            ['name' => 'prescription.create', 'group' => 'prescription', 'description' => 'Create prescriptions'],
            ['name' => 'prescription.update', 'group' => 'prescription', 'description' => 'Update prescriptions'],
            ['name' => 'prescription.delete', 'group' => 'prescription', 'description' => 'Delete prescriptions'],
        ],
    ],

    'medication-schedule' => [
        'permissions' => [
            ['name' => 'medication-schedule.view', 'group' => 'medication-schedule', 'description' => 'View own medication schedules'],
            ['name' => 'medication-schedule.view.all', 'group' => 'medication-schedule', 'description' => 'View all medication schedules'],
            ['name' => 'medication-schedule.create', 'group' => 'medication-schedule', 'description' => 'Create medication schedules'],
            ['name' => 'medication-schedule.update', 'group' => 'medication-schedule', 'description' => 'Update medication schedules'],
            ['name' => 'medication-schedule.delete', 'group' => 'medication-schedule', 'description' => 'Delete medication schedules'],
        ],
    ],

    'patient-report' => [
        'permissions' => [
            ['name' => 'patient-report.view', 'group' => 'patient-report', 'description' => 'View own patient reports'],
            ['name' => 'patient-report.view.all', 'group' => 'patient-report', 'description' => 'View all patient reports'],
            ['name' => 'patient-report.create', 'group' => 'patient-report', 'description' => 'Create patient reports'],
            ['name' => 'patient-report.update', 'group' => 'patient-report', 'description' => 'Update patient reports'],
            ['name' => 'patient-report.delete', 'group' => 'patient-report', 'description' => 'Delete patient reports'],
        ],
    ],

    'follow-up' => [
        'permissions' => [
            ['name' => 'follow-up.view', 'group' => 'follow-up', 'description' => 'View own follow-ups'],
            ['name' => 'follow-up.view.all', 'group' => 'follow-up', 'description' => 'View all follow-ups'],
            ['name' => 'follow-up.create', 'group' => 'follow-up', 'description' => 'Create follow-ups'],
            ['name' => 'follow-up.update', 'group' => 'follow-up', 'description' => 'Update follow-ups'],
            ['name' => 'follow-up.delete', 'group' => 'follow-up', 'description' => 'Delete follow-ups'],
        ],
    ],

    'room' => [
        'permissions' => [
            ['name' => 'room.view', 'group' => 'room', 'description' => 'View rooms, types, beds, and blocks'],
            ['name' => 'room.create', 'group' => 'room', 'description' => 'Create rooms, types, beds, and blocks'],
            ['name' => 'room.update', 'group' => 'room', 'description' => 'Update rooms, types, beds, and blocks'],
            ['name' => 'room.delete', 'group' => 'room', 'description' => 'Delete rooms, types, beds, and blocks'],
        ],
    ],

    'room-booking' => [
        'permissions' => [
            ['name' => 'room-booking.view', 'group' => 'room-booking', 'description' => 'View own room bookings'],
            ['name' => 'room-booking.view.all', 'group' => 'room-booking', 'description' => 'View all room bookings'],
            ['name' => 'room-booking.create', 'group' => 'room-booking', 'description' => 'Create room bookings'],
            ['name' => 'room-booking.update', 'group' => 'room-booking', 'description' => 'Update room bookings'],
            ['name' => 'room-booking.delete', 'group' => 'room-booking', 'description' => 'Delete room bookings'],
        ],
    ],

    'service' => [
        'permissions' => [
            ['name' => 'service.view', 'group' => 'service', 'description' => 'View clinic services'],
            ['name' => 'service.create', 'group' => 'service', 'description' => 'Create clinic services'],
            ['name' => 'service.update', 'group' => 'service', 'description' => 'Update clinic services'],
            ['name' => 'service.delete', 'group' => 'service', 'description' => 'Delete clinic services'],
        ],
    ],

    'bill' => [
        'permissions' => [
            ['name' => 'bill.view', 'group' => 'bill', 'description' => 'View own bills'],
            ['name' => 'bill.view.all', 'group' => 'bill', 'description' => 'View all bills'],
            ['name' => 'bill.create', 'group' => 'bill', 'description' => 'Create bills'],
            ['name' => 'bill.update', 'group' => 'bill', 'description' => 'Update bills'],
            ['name' => 'bill.delete', 'group' => 'bill', 'description' => 'Delete bills'],
        ],
    ],

    'payment' => [
        'permissions' => [
            ['name' => 'payment.view', 'group' => 'payment', 'description' => 'View own payments'],
            ['name' => 'payment.view.all', 'group' => 'payment', 'description' => 'View all payments'],
            ['name' => 'payment.create', 'group' => 'payment', 'description' => 'Record payments'],
            ['name' => 'payment.delete', 'group' => 'payment', 'description' => 'Delete payments'],
        ],
    ],

    'refund' => [
        'permissions' => [
            ['name' => 'refund.view', 'group' => 'refund', 'description' => 'View refunds'],
            ['name' => 'refund.create', 'group' => 'refund', 'description' => 'Issue refunds'],
            ['name' => 'refund.delete', 'group' => 'refund', 'description' => 'Delete refunds'],
        ],
    ],

    'reminder-preference' => [
        'permissions' => [
            ['name' => 'reminder-preference.view', 'group' => 'reminder-preference', 'description' => 'View own reminder preferences'],
            ['name' => 'reminder-preference.view.all', 'group' => 'reminder-preference', 'description' => 'View all reminder preferences'],
            ['name' => 'reminder-preference.update', 'group' => 'reminder-preference', 'description' => 'Update reminder preferences'],
        ],
    ],

    'reminder' => [
        'permissions' => [
            ['name' => 'reminder.view', 'group' => 'reminder', 'description' => 'View own reminders and SMS attempts'],
            ['name' => 'reminder.view.all', 'group' => 'reminder', 'description' => 'View all reminders and SMS attempts'],
            ['name' => 'reminder.create', 'group' => 'reminder', 'description' => 'Schedule reminders'],
            ['name' => 'reminder.update', 'group' => 'reminder', 'description' => 'Update reminders'],
            ['name' => 'reminder.delete', 'group' => 'reminder', 'description' => 'Delete reminders'],
            ['name' => 'reminder.dispatch', 'group' => 'reminder', 'description' => 'Generate and dispatch SMS reminders'],
        ],
    ],

    'qr-code' => [
        'permissions' => [
            ['name' => 'qr-code.view', 'group' => 'qr-code', 'description' => 'View own QR codes'],
            ['name' => 'qr-code.view.all', 'group' => 'qr-code', 'description' => 'View all QR codes'],
            ['name' => 'qr-code.create', 'group' => 'qr-code', 'description' => 'Issue QR codes'],
            ['name' => 'qr-code.update', 'group' => 'qr-code', 'description' => 'Revoke QR codes'],
            ['name' => 'qr-code.delete', 'group' => 'qr-code', 'description' => 'Delete QR codes'],
        ],
    ],

    'feedback' => [
        'permissions' => [
            ['name' => 'feedback.view', 'group' => 'feedback', 'description' => 'View own feedback'],
            ['name' => 'feedback.view.all', 'group' => 'feedback', 'description' => 'View all patient feedback'],
            ['name' => 'feedback.create', 'group' => 'feedback', 'description' => 'Submit patient feedback'],
            ['name' => 'feedback.update', 'group' => 'feedback', 'description' => 'Review and update patient feedback'],
            ['name' => 'feedback.delete', 'group' => 'feedback', 'description' => 'Delete patient feedback'],
        ],
    ],

    'doctor-review' => [
        'permissions' => [
            ['name' => 'doctor-review.view', 'group' => 'doctor-review', 'description' => 'View own doctor reviews'],
            ['name' => 'doctor-review.view.all', 'group' => 'doctor-review', 'description' => 'View all doctor reviews'],
            ['name' => 'doctor-review.create', 'group' => 'doctor-review', 'description' => 'Submit doctor reviews'],
            ['name' => 'doctor-review.update', 'group' => 'doctor-review', 'description' => 'Moderate doctor reviews'],
            ['name' => 'doctor-review.delete', 'group' => 'doctor-review', 'description' => 'Delete doctor reviews'],
        ],
    ],

    'complaint' => [
        'permissions' => [
            ['name' => 'complaint.view', 'group' => 'complaint', 'description' => 'View own complaints'],
            ['name' => 'complaint.view.all', 'group' => 'complaint', 'description' => 'View all complaints'],
            ['name' => 'complaint.create', 'group' => 'complaint', 'description' => 'Submit complaints'],
            ['name' => 'complaint.update', 'group' => 'complaint', 'description' => 'Handle and resolve complaints'],
            ['name' => 'complaint.delete', 'group' => 'complaint', 'description' => 'Delete complaints'],
        ],
    ],

    'clinic-setting' => [
        'permissions' => [
            ['name' => 'clinic-setting.view', 'group' => 'clinic-setting', 'description' => 'View clinic profile and reminder settings'],
            ['name' => 'clinic-setting.update', 'group' => 'clinic-setting', 'description' => 'Update clinic profile and reminder settings'],
        ],
    ],

    'settings' => [
        'permissions' => [
            ['name' => 'settings.view', 'group' => 'settings', 'description' => 'View settings', 'is_system' => true],
            ['name' => 'settings.update', 'group' => 'settings', 'description' => 'Update settings', 'is_system' => true],
        ],
    ],

    'audit' => [
        'permissions' => [
            ['name' => 'audit.view', 'group' => 'audit', 'description' => 'View audit log entries of own actions'],
            ['name' => 'audit.view.all', 'group' => 'audit', 'description' => 'View all audit log entries'],
            ['name' => 'audit.manage', 'group' => 'audit', 'description' => 'Prune audit log entries per the retention windows'],
            ['name' => 'audit.export', 'group' => 'audit', 'description' => 'Export audit log entries'],
        ],
    ],

    'developer' => [
        'permissions' => [
            ['name' => 'developer.view', 'group' => 'developer', 'description' => 'Access developer tools', 'is_system' => true],
        ],
    ],

    'backup' => [
        'permissions' => [
            ['name' => 'backup.view', 'group' => 'backup', 'description' => 'View backups and the run history', 'is_system' => true],
            ['name' => 'backup.manage', 'group' => 'backup', 'description' => 'Run backups and manage backup settings', 'is_system' => true],
        ],
    ],

];
