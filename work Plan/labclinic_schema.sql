-- Labclinic proposed MySQL 8 schema. Application transactions required for booking and refunds.

CREATE DATABASE IF NOT EXISTS labclinic CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE labclinic;

CREATE TABLE `users` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `password` VARCHAR(255) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`email`)
) ENGINE=InnoDB;

CREATE TABLE `roles` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`name`)
) ENGINE=InnoDB;

CREATE TABLE `permissions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`name`)
) ENGINE=InnoDB;

CREATE TABLE `user_roles` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `role_id` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`user_id`,`role_id`)
) ENGINE=InnoDB;

CREATE TABLE `role_permissions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `role_id` BIGINT UNSIGNED NOT NULL,
  `permission_id` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`role_id`,`permission_id`)
) ENGINE=InnoDB;

CREATE TABLE `patients` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NULL,
  `patient_no` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) NOT NULL,
  `birth_date` DATE NULL,
  `reported_age` BIGINT UNSIGNED NULL,
  `address` TEXT NULL,
  `blood_group` VARCHAR(255) NULL,
  `health_notes` TEXT NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`patient_no`),
  UNIQUE (`user_id`)
) ENGINE=InnoDB;

CREATE TABLE `patient_match_reviews` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `candidate_id` BIGINT UNSIGNED NOT NULL,
  `decision` VARCHAR(255) NOT NULL,
  `reviewed_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `departments` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `doctors` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `department_id` BIGINT UNSIGNED NOT NULL,
  `registration_no` VARCHAR(255) NULL,
  `visit_fee` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`user_id`)
) ENGINE=InnoDB;

CREATE TABLE `doctor_schedules` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` BIGINT UNSIGNED NOT NULL,
  `weekday` BIGINT UNSIGNED NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `slot_minutes` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `doctor_leaves` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` BIGINT UNSIGNED NOT NULL,
  `starts_at` DATETIME NOT NULL,
  `ends_at` DATETIME NOT NULL,
  `reason` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `doctor_slots` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` BIGINT UNSIGNED NOT NULL,
  `starts_at` DATETIME NOT NULL,
  `ends_at` DATETIME NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`doctor_id`,`starts_at`)
) ENGINE=InnoDB;

CREATE TABLE `appointments` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `doctor_id` BIGINT UNSIGNED NOT NULL,
  `slot_id` BIGINT UNSIGNED NULL,
  `active_slot_id` BIGINT UNSIGNED NULL,
  `status` VARCHAR(255) NOT NULL,
  `requested_at` DATETIME NOT NULL,
  `booked_fee` DECIMAL(14,2) NULL,
  `checked_in_at` DATETIME NULL,
  `queue_no` BIGINT UNSIGNED NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`active_slot_id`)
) ENGINE=InnoDB;

CREATE TABLE `appointment_history` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `appointment_id` BIGINT UNSIGNED NOT NULL,
  `old_slot_id` BIGINT UNSIGNED NULL,
  `new_slot_id` BIGINT UNSIGNED NULL,
  `status` VARCHAR(255) NOT NULL,
  `reason` TEXT NULL,
  `changed_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `consultations` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `appointment_id` BIGINT UNSIGNED NOT NULL,
  `symptoms` TEXT NULL,
  `observations` TEXT NULL,
  `diagnosis` TEXT NULL,
  `treatment_notes` TEXT NULL,
  `completed_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`appointment_id`)
) ENGINE=InnoDB;

CREATE TABLE `prescriptions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `consultation_id` BIGINT UNSIGNED NOT NULL,
  `prescription_no` VARCHAR(255) NOT NULL,
  `issued_at` DATETIME NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `shared_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`prescription_no`)
) ENGINE=InnoDB;

CREATE TABLE `medicines` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `information_url` VARCHAR(255) NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `prescription_items` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `prescription_id` BIGINT UNSIGNED NOT NULL,
  `medicine_id` BIGINT UNSIGNED NULL,
  `medicine_name` VARCHAR(255) NOT NULL,
  `dose` VARCHAR(255) NOT NULL,
  `frequency` VARCHAR(255) NOT NULL,
  `duration` VARCHAR(255) NOT NULL,
  `instructions` TEXT NULL,
  `information_url` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `patient_reports` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `consultation_id` BIGINT UNSIGNED NULL,
  `title` VARCHAR(255) NOT NULL,
  `storage_key` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(255) NOT NULL,
  `report_date` DATE NOT NULL,
  `shared_at` DATETIME NULL,
  `uploaded_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `follow_ups` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `consultation_id` BIGINT UNSIGNED NOT NULL,
  `visit_date` DATE NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `room_types` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `rooms` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `room_type_id` BIGINT UNSIGNED NOT NULL,
  `room_no` VARCHAR(255) NOT NULL,
  `daily_charge` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`room_no`)
) ENGINE=InnoDB;

CREATE TABLE `beds` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `room_id` BIGINT UNSIGNED NOT NULL,
  `bed_no` VARCHAR(255) NOT NULL,
  `daily_charge` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`room_id`,`bed_no`)
) ENGINE=InnoDB;

CREATE TABLE `room_bookings` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `room_id` BIGINT UNSIGNED NOT NULL,
  `bed_id` BIGINT UNSIGNED NULL,
  `starts_at` DATETIME NOT NULL,
  `ends_at` DATETIME NOT NULL,
  `daily_charge` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `checked_in_at` DATETIME NULL,
  `checked_out_at` DATETIME NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `room_blocks` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `room_id` BIGINT UNSIGNED NOT NULL,
  `bed_id` BIGINT UNSIGNED NULL,
  `starts_at` DATETIME NOT NULL,
  `ends_at` DATETIME NOT NULL,
  `reason` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `services` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `price` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `bills` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `bill_no` VARCHAR(255) NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `issued_at` DATETIME NOT NULL,
  `discount` DECIMAL(14,2) NOT NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `cancel_reason` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`bill_no`)
) ENGINE=InnoDB;

CREATE TABLE `bill_items` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `bill_id` BIGINT UNSIGNED NOT NULL,
  `service_id` BIGINT UNSIGNED NULL,
  `appointment_id` BIGINT UNSIGNED NULL,
  `room_booking_id` BIGINT UNSIGNED NULL,
  `description` VARCHAR(255) NOT NULL,
  `quantity` DECIMAL(12,3) NOT NULL,
  `unit_price` DECIMAL(14,2) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `payments` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `bill_id` BIGINT UNSIGNED NOT NULL,
  `receipt_no` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `method` VARCHAR(255) NOT NULL,
  `reference` VARCHAR(255) NULL,
  `paid_at` DATETIME NOT NULL,
  `received_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`receipt_no`)
) ENGINE=InnoDB;

CREATE TABLE `refunds` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `payment_id` BIGINT UNSIGNED NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `reason` TEXT NOT NULL,
  `reference` VARCHAR(255) NULL,
  `refunded_at` DATETIME NOT NULL,
  `processed_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `reminder_preferences` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `medicine_sms` BOOLEAN NOT NULL,
  `visit_sms` BOOLEAN NOT NULL,
  `followup_sms` BOOLEAN NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`patient_id`)
) ENGINE=InnoDB;

CREATE TABLE `medication_schedules` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `prescription_item_id` BIGINT UNSIGNED NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `medication_times` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `medication_schedule_id` BIGINT UNSIGNED NOT NULL,
  `taking_time` TIME NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`medication_schedule_id`,`taking_time`)
) ENGINE=InnoDB;

CREATE TABLE `reminders` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `appointment_id` BIGINT UNSIGNED NULL,
  `follow_up_id` BIGINT UNSIGNED NULL,
  `medication_time_id` BIGINT UNSIGNED NULL,
  `kind` VARCHAR(255) NOT NULL,
  `send_at` DATETIME NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `dedupe_key` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`dedupe_key`)
) ENGINE=InnoDB;

CREATE TABLE `sms_attempts` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `reminder_id` BIGINT UNSIGNED NOT NULL,
  `recipient` VARCHAR(255) NOT NULL,
  `provider_reference` VARCHAR(255) NULL,
  `status` VARCHAR(255) NOT NULL,
  `attempted_at` DATETIME NOT NULL,
  `error_message` TEXT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `qr_codes` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NULL,
  `prescription_id` BIGINT UNSIGNED NULL,
  `token_hash` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NULL,
  `revoked_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  UNIQUE (`token_hash`)
) ENGINE=InnoDB;

CREATE TABLE `feedback` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `patient_id` BIGINT UNSIGNED NOT NULL,
  `rating` BIGINT UNSIGNED NOT NULL,
  `comment` TEXT NULL,
  `reviewed_at` DATETIME NULL,
  `reviewed_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `doctor_reviews` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `appointment_id` BIGINT UNSIGNED NOT NULL,
  `rating` BIGINT UNSIGNED NOT NULL,
  `comment` TEXT NULL,
  `status` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `complaints` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `appointment_id` BIGINT UNSIGNED NOT NULL,
  `message` TEXT NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `response` TEXT NULL,
  `handled_by` BIGINT UNSIGNED NULL,
  `resolved_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `clinic_settings` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `clinic_name` VARCHAR(255) NOT NULL,
  `address` TEXT NOT NULL,
  `phone` VARCHAR(255) NOT NULL,
  `ambulance_phone` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10,7) NULL,
  `longitude` DECIMAL(10,7) NULL,
  `prescription_header` TEXT NULL,
  `receipt_header` TEXT NULL,
  `visit_reminder_minutes` BIGINT UNSIGNED NOT NULL,
  `followup_reminder_minutes` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `ai_knowledge` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `status` VARCHAR(255) NOT NULL,
  `approved_by` BIGINT UNSIGNED NULL,
  `approved_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `audit_logs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NULL,
  `entity_type` VARCHAR(255) NOT NULL,
  `entity_id` BIGINT UNSIGNED NOT NULL,
  `action` VARCHAR(255) NOT NULL,
  `metadata` JSON NULL,
  `occurred_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE `backup_runs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `status` VARCHAR(255) NOT NULL,
  `started_at` DATETIME NOT NULL,
  `finished_at` DATETIME NULL,
  `storage_key` VARCHAR(255) NULL,
  `restore_checked_at` DATETIME NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB;

ALTER TABLE `user_roles` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `user_roles` ADD FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT;

ALTER TABLE `role_permissions` ADD FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT;

ALTER TABLE `role_permissions` ADD FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patients` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patients` ADD FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_match_reviews` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_match_reviews` ADD FOREIGN KEY (`candidate_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_match_reviews` ADD FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctors` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctors` ADD FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctor_schedules` ADD FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctor_leaves` ADD FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctor_slots` ADD FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointments` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointments` ADD FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointments` ADD FOREIGN KEY (`slot_id`) REFERENCES `doctor_slots` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointments` ADD FOREIGN KEY (`active_slot_id`) REFERENCES `doctor_slots` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointments` ADD FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointment_history` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointment_history` ADD FOREIGN KEY (`old_slot_id`) REFERENCES `doctor_slots` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointment_history` ADD FOREIGN KEY (`new_slot_id`) REFERENCES `doctor_slots` (`id`) ON DELETE RESTRICT;

ALTER TABLE `appointment_history` ADD FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `consultations` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `prescriptions` ADD FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `prescription_items` ADD FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`) ON DELETE RESTRICT;

ALTER TABLE `prescription_items` ADD FOREIGN KEY (`medicine_id`) REFERENCES `medicines` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_reports` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_reports` ADD FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `patient_reports` ADD FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `follow_ups` ADD FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `rooms` ADD FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`id`) ON DELETE RESTRICT;

ALTER TABLE `beds` ADD FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_bookings` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_bookings` ADD FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_bookings` ADD FOREIGN KEY (`bed_id`) REFERENCES `beds` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_bookings` ADD FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_blocks` ADD FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE RESTRICT;

ALTER TABLE `room_blocks` ADD FOREIGN KEY (`bed_id`) REFERENCES `beds` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bills` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bills` ADD FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bill_items` ADD FOREIGN KEY (`bill_id`) REFERENCES `bills` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bill_items` ADD FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bill_items` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `bill_items` ADD FOREIGN KEY (`room_booking_id`) REFERENCES `room_bookings` (`id`) ON DELETE RESTRICT;

ALTER TABLE `payments` ADD FOREIGN KEY (`bill_id`) REFERENCES `bills` (`id`) ON DELETE RESTRICT;

ALTER TABLE `payments` ADD FOREIGN KEY (`received_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `refunds` ADD FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `refunds` ADD FOREIGN KEY (`processed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `reminder_preferences` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `medication_schedules` ADD FOREIGN KEY (`prescription_item_id`) REFERENCES `prescription_items` (`id`) ON DELETE RESTRICT;

ALTER TABLE `medication_schedules` ADD FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `medication_times` ADD FOREIGN KEY (`medication_schedule_id`) REFERENCES `medication_schedules` (`id`) ON DELETE RESTRICT;

ALTER TABLE `reminders` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `reminders` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `reminders` ADD FOREIGN KEY (`follow_up_id`) REFERENCES `follow_ups` (`id`) ON DELETE RESTRICT;

ALTER TABLE `reminders` ADD FOREIGN KEY (`medication_time_id`) REFERENCES `medication_times` (`id`) ON DELETE RESTRICT;

ALTER TABLE `sms_attempts` ADD FOREIGN KEY (`reminder_id`) REFERENCES `reminders` (`id`) ON DELETE RESTRICT;

ALTER TABLE `qr_codes` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `qr_codes` ADD FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`) ON DELETE RESTRICT;

ALTER TABLE `feedback` ADD FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE RESTRICT;

ALTER TABLE `feedback` ADD FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `doctor_reviews` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `complaints` ADD FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT;

ALTER TABLE `complaints` ADD FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `ai_knowledge` ADD FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

ALTER TABLE `audit_logs` ADD FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT;

CREATE INDEX idx_patient_phone ON patients(phone);

CREATE INDEX idx_patient_name ON patients(name);

CREATE INDEX idx_room_dates ON room_bookings(room_id, starts_at, ends_at);

CREATE INDEX idx_reminder_due ON reminders(status, send_at);