# Labclinic System Infrastructure & Code Structure

Labclinic is built on a **Laravel 13 + Inertia 3 + React 19 + TypeScript** stack structured around a strict **Service–Repository** architecture. Controllers remain thin, services own business logic, transactions, and domain audit events, repositories own every database query, and `readonly` DTOs carry typed inputs across the HTTP–Service boundary.

---

## 1. Technology Stack & Infrastructure

| Layer / Concern | Technology / Package | Purpose |
| --- | --- | --- |
| Backend framework | Laravel 13 (`^13.17`), PHP 8.3 / 8.4 | Routing, validation, DI container, queues, scheduler |
| Frontend bridge | Inertia.js v3 (`inertiajs/inertia-laravel`, `@inertiajs/react`) | Server-driven SPA navigation & typed page props |
| UI & styling | React 19, TypeScript (strict), Tailwind CSS 4, `shadcn/ui`, `lucide-react` | Component primitives, semantic dark/light tokens, charts |
| Typed routing & forms | Laravel Wayfinder + Zod (`useZodForm`) + `FormRequest` | Generated route/form helpers + dual client/server validation |
| Authentication | Laravel Fortify | Login, registration, email verification, password reset, 2FA, passkeys |
| Authorization (RBAC) | `spatie/laravel-permission` + Policies + `PermissionRegistry` | Role/permission matrix, system roles, `Gate::authorize` |
| Database | MySQL / PostgreSQL (production/local), SQLite `:memory:` (tests) | 40+ migrations across core platform + clinic domain |
| Queues & Async Jobs | `database` / `redis` queue drivers (`QueueRegistry`: `critical`, `default`, `heavy`), Laravel Horizon | Async mail, notifications, backups, exports/imports |
| Audit logging | `spatie/laravel-activitylog` v5 + `AuditLogService` | Selective `LogsActivity` allowlists + named domain events |
| Exports & Imports | `maatwebsite/excel` + `DataProcessingJob` + Pipeline Telemetry | Async CSV/XLSX processing with progress, retries & artifacts |
| Settings | `ahs12/laravel-setanjo` (`SettingKey`, `UserSettingKey`) | Untyped/typed global settings + per-user preferences |
| Media & Storage | `spatie/laravel-medialibrary` + `league/flysystem-aws-s3-v3` | Local disks, user uploads, patient reports, S3/R2 remote storage |
| Backups | `spatie/laravel-backup` + `BackupScheduleService` | DB-driven local + remote backups with `BackupRun` tracking |
| Observability | Laravel Telescope (dev), Pulse, Horizon, `spatie/laravel-health` | Health checks, server metrics, queue monitoring |
| Localization | `lang/app/{en,bn,fr,de,es}.json` + `SetLocale` + `useTranslation` | 5-locale UI & backend translation parity |
| Quality Gates | Laravel Pint, PHPStan/Larastan, Pest 5, Vite+, TypeScript, Vitest | Automated format, static analysis, and unit/feature tests |

---

## 2. Request & Data-Flow Architecture

```text
Browser (React 19 + Wayfinder + Zod)
  │
  ├─ HTTP Request (Inertia visit / form submit)
  ▼
Middleware Stack (AuditRequestContext, SetLocale, HandleAppearance, EnsureUserIsActive, HandleInertiaRequests)
  │
  ▼
Controller (app/Http/Controllers/**)
  ├─ FormRequest validation (app/Http/Requests/**)
  ├─ Policy check via Gate::authorize(...) (app/Policies/**)
  ├─ Converts request to readonly DTO / FilterDTO (app/DTOs/**)
  └─ Calls ONE Service method
        │
        ▼
Service (app/Services/**)
  ├─ Owns DB::transaction(...) boundaries
  ├─ Enforces domain rules & state transitions (Enums)
  ├─ Records named events via AuditLogService::record(...)
  ├─ Dispatches queued Jobs / Notifications after commit
  └─ Orchestrates RepositoryInterface contracts (app/Repositories/Contracts/**)
        │
        ▼
Repository (app/Repositories/**, bound in RepositoryServiceProvider)
  ├─ Owns ALL Eloquent queries (buildFilterQuery, paginate, create, update, delete)
  └─ Interacts with Eloquent Models (app/Models/**) ──> Database
        │
        ▼
HTTP Response
  ├─ Inertia::render('page', ['prop' => Resource::make/collection(...)])
  ├─ Redirect (to_route(...) + Inertia::flash('toast', ...))
  └─ JSON / File download response
```

---

## 3. Repository Directory Map

### 3.1 Backend (`app/`)

| Directory | Files / Responsibility |
| --- | --- |
| `app/ActivityLog/` | `AuditContext.php` (request/job `correlation_id`), `AuditLogAction.php` (central secret redaction) |
| `app/Checks/` | `DatabaseMigrationCheck.php` + custom `spatie/laravel-health` checks |
| `app/Console/Commands/` | `AuditCleanCommand`, `BackupScheduleTickCommand`, `CleanupCompletedDataProcessingJobsCommand`, `ConfigureDriversCommand`, `ReapStaleDataProcessingJobsCommand`, `PruneNotificationsCommand`, `SendTestNotificationCommand`, `PintCommand`, `SetupResetCommand`, `SyncPermissionsCommand`, `SyncSettingsCommand` |
| `app/DTOs/` | `readonly` input DTOs and `FilterDTO` classes organized by module (`Appointment`, `AuditLog`, `Backup`, `Billing`, `Clinical`, `DataProcessingJob`, `Developer`, `Doctor`, `File`, `Notification`, `Patient`, `Pipeline`, `Profile`, `Role`, `Room`, `Setting`, `Setup`, `Storage`, `Upload`, `User`) |
| `app/Enums/` | 50 typed PHP enums covering statuses, channels, events, drivers, settings, and blood groups |
| `app/Exceptions/` | `ApiException.php`, `ImportCancelledException.php` |
| `app/Exports/` | `AuditLogExport`, `UserExport`, `ImportReportExport`, `ImportTemplateExport`, `Contracts/Exportable` |
| `app/Helpers/` | `ColorHelper.php`, `EloquentFilterHelper.php` |
| `app/Http/Controllers/` | Thin RESTful controllers grouped by domain (`Appointment`, `AuditLog`, `Backup`, `Billing`, `Clinical`, `Dashboard`, `DataProcessingJob`, `Developer`, `Doctor`, `Export`, `File`, `Notification`, `Patient`, `Role`, `Room`, `Setting`, `Settings`, `Setup`, `User`, plus `HomeController`) |
| `app/Http/Middleware/` | `AuditRequestContext`, `EnsureDeveloperAccess`, `EnsureSetupIncomplete`, `EnsureUserIsActive`, `HandleAppearance`, `HandleInertiaRequests`, `RedirectIfSetupRequired`, `SetLocale` |
| `app/Http/Requests/` | `FormRequest` validation classes aligned 1:1 with store/update/action endpoints |
| `app/Http/Resources/` | `JsonResource` classes shaping Inertia props & API JSON with `whenLoaded` |
| `app/Imports/` | `UserImport`, `ImportResult`, `Contracts/Importable`, `Support/` |
| `app/Jobs/` | `DataProcessingJobDispatcher`, `ProcessExport`, `ProcessImport`, `Concerns/TracksDataProcessingJob`, `Backup/RunBackup`, `Developer/RunMaintenanceCommand` |
| `app/Listeners/` | `Audit/AuthAuditSubscriber`, `Backup/RecordBackupFailure`, `Backup/RecordBackupSuccess` |
| `app/Mail/` | `BackupCompletedMail`, `TestMail` (`ShouldQueue`) |
| `app/Models/` | 38 Eloquent models with typed relations, casts, scopes, and selective `LogsActivity` |
| `app/Notifications/` | `ResetPasswordNotification`, `UserInvitation` |
| `app/Policies/` | 30 authorization policies enforcing module RBAC permissions |
| `app/Providers/` | `AppServiceProvider`, `AuthServiceProvider`, `FortifyServiceProvider`, `HealthServiceProvider`, `HorizonServiceProvider`, `RepositoryServiceProvider`, `SettingsServiceProvider`, `SetupServiceProvider`, `TelescopeServiceProvider` |
| `app/Registry/` | `MaintenanceActionRegistry`, `PermissionRegistry`, `QueueRegistry` |
| `app/Repositories/` | `Contracts/*Interface.php` + concrete implementations grouped by module (all bound in `RepositoryServiceProvider`) |
| `app/Services/` | Business logic + `DB::transaction` orchestration grouped by module (`Appointment`, `Audit`, `Backup`, `Billing`, `Clinical`, `Dashboard`, `DataProcessingJob`, `Developer`, `Doctor`, `File`, `Notification`, `Patient`, `Pipeline`, `Profile`, `Role`, `Room`, `Setting`, `Setup`, `Storage`, `Upload`, `User`) |
| `app/Support/` | `AuditSubjectLabel.php`, `DataProcessingOptions.php` |

### 3.2 Routing (`routes/`)

| Route File | Prefix / Domain |
| --- | --- |
| `routes/web.php` | Root redirect, `POST /locale`, `GET /dashboard`, and `require` includes for all modular route files |
| `routes/patients.php` | `/patients`, `/patient-match-reviews` |
| `routes/clinic.php` | `/departments`, `/doctors`, `/doctor-schedules`, `/doctor-leaves`, `/doctor-slots`, `/appointments`, `/consultations`, `/medicines`, `/prescriptions`, `/patient-reports`, `/follow-ups`, `/room-types`, `/rooms`, `/beds`, `/room-blocks`, `/room-bookings`, `/services`, `/bills`, `/payments`, `/refunds`, `/reminder-preferences` |
| `routes/users.php` | `/users`, `/invitations` |
| `routes/roles.php` | `/roles` |
| `routes/activity.php` | `/activity` (Data Processing Center, live timeline events, export/import triggers, template downloads) |
| `routes/exports.php` | `/exports` (export API & artifact downloads) |
| `routes/files.php` | `/files` (uploads & generated files browser) |
| `routes/audit.php` | `/audit-logs` (audit trail listing, detail view, manual retention prune) |
| `routes/notifications.php` | `/notifications` |
| `routes/settings.php` | `/settings/*` (profile, security/2FA/passkeys, appearance, notification preferences) |
| `routes/admin.php` | `/admin/*` (global settings, mail, remote storage, backups, developer tools) |
| `routes/setup.php` | `/setup/*` (first-run installation wizard) |
| `routes/console.php` | Scheduled tasks (`data-processing:*`, `notifications:prune`, `audit:clean`, `backup:schedule-tick`, `health:*`, `pulse:check --once`) |

### 3.3 Database (`database/`)

- **`database/migrations/`**:
  - **Platform & Auth**: `users` (with status & invitation columns), `cache`, `jobs`, `passkeys`, `two_factor` columns, `permissions`/`roles` (Spatie), `setanjo_settings`, `health_*`, `pulse_*`, `media`, `telescope_entries`, `data_processing_jobs`, `pipeline_events`, `uploads`, `command_runs`, `notifications`/`notification_targets`/`notification_reads`, `activity_log`, `backup_runs`.
  - **Clinic Domain (`2026_11_29_000001` – `000026`)**:
    1. `patients`, `patient_match_reviews`, `reminder_preferences`
    2. `departments`, `doctors`, `doctor_schedules`, `doctor_leaves`, `doctor_slots`
    3. `appointments`, `appointment_history`
    4. `consultations`, `medicines`, `prescriptions`, `prescription_items`, `patient_reports`, `follow_ups`
    5. `room_types`, `rooms`, `beds`, `room_bookings`, `room_blocks`
    6. `services`, `bills`, `bill_items`, `payments`, `refunds`
- **`database/factories/`**: 35 model factories covering platform and all clinic models.
- **`database/seeders/`**:
  - `DatabaseSeeder` — seeds RBAC + Settings only (`PermissionSeeder`, `RoleSeeder`, `SettingSeeder`, plus non-production `UserSeeder`).
  - `ClinicDemoSeeder` — non-production guarded, idempotent Faker demo data across all 26 clinic tables.

### 3.4 Frontend (`resources/js/`)

| Directory | Contents |
| --- | --- |
| `resources/js/pages/` | Inertia pages: `dashboard.tsx`, `welcome.tsx`, `patients/{index,match-reviews,reminder-preferences}`, `departments/index`, `doctors/{index,slots}`, `appointments/index`, `clinical/{consultations,medicines,prescriptions,patient-reports,follow-ups}`, `rooms/{index,bookings}`, `billing/{services,bills,payments}`, `users/index`, `roles/index`, `audit-logs/index`, `data-processing/{index,show}`, `files/index`, `notifications/index`, `settings/*`, `admin/*`, `auth/*`, `setup/index`, `errors/error` |
| `resources/js/components/` | `app/` (`data-table`, `page-header`, `confirm-dialog`), `clinic/` (all clinic form/detail/transition dialogs + `status-badge`), `patient/` (form, details sheet, match review dialog, row actions), `charts/` (`BarChart`, `DonutChart`, series helpers), `data-processing/` (dialogs, timeline, inspector, artifacts), `ui/` (shadcn primitives — do not edit), `user/`, `role/`, `setting/`, `setup/`, `developer/`, `notification/`, `file/`, `timeline/` |
| `resources/js/hooks/` | `use-can`, `use-translation`, `use-zod-form`, `use-data-table-filters`, `use-table-preferences`, `use-live-poll`, `use-job-poll`, `use-notification-poll`, `use-appearance`, `use-command-palette`, `use-flash-toast`, `use-two-factor-auth`, etc. |
| `resources/js/lib/` | `app-navigation.ts`, `format.ts`, `datetime.ts`, `locale.ts`, `appearance.ts`, `data-table-columns.ts`, `table-preferences.ts`, `schemas/*.ts` (Zod schemas per module) |
| `resources/js/types/` | Strict TypeScript contracts per module (`appointment`, `audit`, `auth`, `backup`, `billing`, `clinical`, `dashboard`, `data-processing`, `developer`, `doctor`, `file`, `navigation`, `notification`, `pagination`, `patient`, `role`, `room`, `setting`, `setup`, `ui`, `user`) |
| `resources/js/layouts/` | `app-layout.tsx` (`app-sidebar-layout`, `app-header-layout`), `auth-layout.tsx`, `admin/layout.tsx`, `settings/layout.tsx` |
| `resources/js/actions/`, `routes/`, `wayfinder/` | Auto-generated Wayfinder route/form helpers (do not edit manually; regenerate via `php artisan wayfinder:generate --with-form` or `npm run build`) |

---

## 4. Complete Module Inventory (Backend ↔ Frontend)

### 4.1 Core Platform Modules

| Module | Model(s) | Repository & Service | Controller(s) | Frontend Page(s) |
| --- | --- | --- | --- | --- |
| **Dashboard** | Aggregated KPIs | `DashboardRepositoryInterface` → `DashboardRepository` → `DashboardService` | `DashboardController` | `pages/dashboard.tsx` |
| **Users & Invitations** | `User` | `UserRepositoryInterface` → `UserRepository` → `UserService` | `UserController`, `InvitationController` | `pages/users/index.tsx`, `pages/auth/accept-invitation.tsx` |
| **Roles & Permissions** | `Role`, `Permission` | `RoleRepositoryInterface` → `RoleRepository` → `RoleService` | `RoleController` | `pages/roles/index.tsx` |
| **Audit Trail** | `AuditActivity` | `AuditLogRepositoryInterface` → `AuditLogRepository` → `AuditLogService` | `AuditLogController` | `pages/audit-logs/index.tsx` |
| **Data Processing Center** | `DataProcessingJob`, `PipelineEvent` | `DataProcessingJobRepositoryInterface` → `DataProcessingJobService`, `PipelineRunAggregator` | `ActivityController`, `ExportController` | `pages/data-processing/{index,show}.tsx` |
| **Files & Media** | `Upload`, Spatie `Media` | `UploadRepositoryInterface` → `UploadService`, `FileBrowserService` | `FileController` | `pages/files/index.tsx` |
| **Notifications** | `Notification`, `NotificationTarget`, `NotificationRead` | `NotificationRepositoryInterface` → `NotificationService` | `NotificationController` | `pages/notifications/index.tsx` |
| **Settings, Storage & Backups** | `BackupRun`, Setanjo settings | `BackupRunRepositoryInterface` → `SettingService`, `BackupService`, `BackupScheduleService`, `StorageConfigurator` | `SettingController`, `MailSettingController`, `StorageSettingController`, `BackupController`, `AppearanceController`, `LocaleController`, `NotificationPreferenceController`, `ProfileController`, `SecurityController` | `pages/admin/*`, `pages/settings/*` |
| **Developer & Setup** | `CommandRun` | `CommandRunRepositoryInterface` → `DeveloperService`, `CommandRunService`, `SetupService` | `DeveloperController`, `SetupController` | `pages/admin/developer.tsx`, `pages/setup/index.tsx` |

### 4.2 Clinic Domain Modules

| Domain / Table(s) | Model(s) & Enum(s) | Repository & Service | Controller(s) & Policy | Frontend Page(s) & Schemas |
| --- | --- | --- | --- | --- |
| **Patients** (`patients`) | `Patient` (`BloodGroup`) | `PatientRepositoryInterface` → `PatientService` | `PatientController`, `PatientPolicy` | `pages/patients/index.tsx`, `components/patient/*`, `schemas/patient.ts` |
| **Patient Match Reviews** (`patient_match_reviews`) | `PatientMatchReview` (`PatientMatchDecision`) | `PatientMatchReviewRepositoryInterface` → `PatientMatchReviewService` | `PatientMatchReviewController`, `PatientMatchReviewPolicy` | `pages/patients/match-reviews.tsx` |
| **Reminder Preferences** (`reminder_preferences`) | `ReminderPreference` | `ReminderPreferenceRepositoryInterface` → `ReminderPreferenceService` | `ReminderPreferenceController`, `ReminderPreferencePolicy` | `pages/patients/reminder-preferences.tsx`, `schemas/reminder-preference.ts` |
| **Departments** (`departments`) | `Department` (`DepartmentStatus`) | `DepartmentRepositoryInterface` → `DepartmentService` | `DepartmentController`, `DepartmentPolicy` | `pages/departments/index.tsx`, `schemas/doctor.ts` |
| **Doctors & Schedules** (`doctors`, `doctor_schedules`, `doctor_leaves`, `doctor_slots`) | `Doctor` (`DoctorStatus`), `DoctorSchedule`, `DoctorLeave`, `DoctorSlot` (`DoctorSlotStatus`) | `DoctorRepositoryInterface`, `DoctorScheduleRepositoryInterface`, `DoctorLeaveRepositoryInterface`, `DoctorSlotRepositoryInterface` → `DoctorService`, `DoctorScheduleService`, `DoctorLeaveService`, `DoctorSlotService` | `DoctorController`, `DoctorScheduleController`, `DoctorLeaveController`, `DoctorSlotController`, `Doctor*Policy` | `pages/doctors/{index,slots}.tsx`, `components/clinic/doctor-*.tsx`, `schemas/doctor.ts` |
| **Appointments** (`appointments`, `appointment_history`) | `Appointment` (`AppointmentStatus`), `AppointmentHistory` | `AppointmentRepositoryInterface`, `AppointmentHistoryRepositoryInterface` → `AppointmentService` | `AppointmentController`, `AppointmentPolicy` | `pages/appointments/index.tsx`, `components/clinic/appointment-dialogs.tsx`, `schemas/appointment.ts` |
| **Consultations** (`consultations`) | `Consultation` | `ConsultationRepositoryInterface` → `ConsultationService` | `ConsultationController`, `ConsultationPolicy` | `pages/clinical/consultations.tsx`, `schemas/clinical.ts` |
| **Medicines** (`medicines`) | `Medicine` (`MedicineStatus`) | `MedicineRepositoryInterface` → `MedicineService` | `MedicineController`, `MedicinePolicy` | `pages/clinical/medicines.tsx`, `schemas/clinical.ts` |
| **Prescriptions** (`prescriptions`, `prescription_items`) | `Prescription` (`PrescriptionStatus`), `PrescriptionItem` | `PrescriptionRepositoryInterface` → `PrescriptionService` | `PrescriptionController`, `PrescriptionPolicy` | `pages/clinical/prescriptions.tsx`, `schemas/clinical.ts` |
| **Patient Reports** (`patient_reports`) | `PatientReport` | `PatientReportRepositoryInterface` → `PatientReportService` | `PatientReportController`, `PatientReportPolicy` | `pages/clinical/patient-reports.tsx`, `schemas/clinical.ts` |
| **Follow-Ups** (`follow_ups`) | `FollowUp` (`FollowUpStatus`) | `FollowUpRepositoryInterface` → `FollowUpService` | `FollowUpController`, `FollowUpPolicy` | `pages/clinical/follow-ups.tsx`, `schemas/clinical.ts` |
| **Rooms, Beds & Blocks** (`room_types`, `rooms`, `beds`, `room_blocks`) | `RoomType`, `Room` (`RoomStatus`), `Bed` (`BedStatus`), `RoomBlock` | `RoomTypeRepositoryInterface`, `RoomRepositoryInterface`, `BedRepositoryInterface`, `RoomBlockRepositoryInterface` → `RoomTypeService`, `RoomService`, `BedService`, `RoomBlockService` | `RoomTypeController`, `RoomController`, `BedController`, `RoomBlockController`, `*Policy` | `pages/rooms/index.tsx`, `components/clinic/room-dialogs.tsx`, `schemas/room.ts` |
| **Room Bookings** (`room_bookings`) | `RoomBooking` (`RoomBookingStatus`) | `RoomBookingRepositoryInterface` → `RoomBookingService` | `RoomBookingController`, `RoomBookingPolicy` | `pages/rooms/bookings.tsx`, `schemas/room.ts` |
| **Billing Services** (`services`) | `Service` (`ServiceStatus`) | `ServiceRepositoryInterface` → `ServiceCatalogService` | `ServiceController`, `ServicePolicy` | `pages/billing/services.tsx`, `schemas/billing.ts` |
| **Bills & Items** (`bills`, `bill_items`) | `Bill` (`BillStatus`), `BillItem` | `BillRepositoryInterface` → `BillService` | `BillController`, `BillPolicy` | `pages/billing/bills.tsx`, `components/clinic/billing-dialogs.tsx`, `schemas/billing.ts` |
| **Payments & Refunds** (`payments`, `refunds`) | `Payment` (`PaymentMethod`), `Refund` | `PaymentRepositoryInterface`, `RefundRepositoryInterface` → `PaymentService`, `RefundService` | `PaymentController`, `RefundController`, `PaymentPolicy`, `RefundPolicy` | `pages/billing/payments.tsx`, `schemas/billing.ts` |

---

## 5. Cross-Cutting Infrastructure Contracts

### 5.1 RBAC & Authorization
- All permissions are declared in `config/permission-registry.php` and synchronized via `php artisan permission:sync` (`PermissionRegistry`).
- System roles (`is_system = true` in `RoleSeeder`):
  - **Super Admin** — all permissions + `Gate::before` bypass.
  - **Admin** — full operational and clinic permissions (excludes `role.update`, `role.delete`, `settings.update`, `audit.manage`).
  - **Member** — self-service scope (`patient.view`, `appointment.view`, `prescription.view`, `patient-report.view`, `follow-up.view`, `bill.view`, `payment.view`, `reminder-preference.view`, `reminder-preference.update`, plus own files/exports).
- Every controller action enforces authorization via `Gate::authorize(...)` against the entity's Policy in `app/Policies/`.

### 5.2 Audit Trail
- **Automatic column-change logging**: Domain models use `LogsActivity` with an explicit `logOnly([...])` allowlist, `logOnlyDirty()`, and `dontLogEmptyChanges()`. High-frequency/child line-item tables (`appointment_history`, `prescription_items`, `bill_items`, `data_processing_jobs`) do not emit automatic diff churn.
- **Named domain events**: Business transitions (`APPOINTMENT_STATUS_CHANGED`, `DOCTOR_SLOTS_GENERATED`, `CONSULTATION_COMPLETED`, `PRESCRIPTION_ISSUED`, `PRESCRIPTION_SHARED`, `PATIENT_REPORT_SHARED`, `PATIENT_MATCH_REVIEWED`, `REMINDER_PREFERENCES_UPDATED`, `ROOM_BOOKING_STATUS_CHANGED`, `BILL_CANCELLED`, `PAYMENT_RECEIVED`, `REFUND_PROCESSED`, plus auth/security/RBAC/settings/backup/job events) are logged via `AuditLogService::record()` inside service transactions.
- **Channels & Retention**: `auth`, `security`, `rbac`, `settings`, `domain` (`AuditLogName`), pruned nightly by `audit:clean`.
- **Subject Labels & Redaction**: `AuditSubjectLabel::resolve()` formats readable labels across all UI (`AuditLogResource`) and CSV/XLSX exports (`AuditLogExport`). Sensitive fields are stripped by `config/activitylog.php` and `AuditLogAction` (`config/audit.php` `redacted_attributes`).

### 5.3 Queues, Scheduler & Reliability
- Queue channels (`App\Registry\QueueRegistry`): `critical`, `default`, `heavy` (`QUEUE_RETRY_AFTER` > heavy timeout).
- Outgoing mail and notifications implement `ShouldQueue` and dispatch after `DB::transaction` commits.
- Long-running Data Processing Center jobs (`ProcessExport`, `ProcessImport`) set `#[FailOnTimeout]`, record `PipelineEvent` telemetry, update heartbeats, and use `TracksDataProcessingJob::failed()`.
- Scheduled commands (`routes/console.php`): `data-processing:cleanup-completed` (daily), `data-processing:reap-stale` (every 5 min), `notifications:prune` (daily), `audit:clean` (daily 03:30), `backup:schedule-tick` (every 5 min), `health:check` (every 5 min), `health:schedule-check-heartbeat` & `pulse:check --once` (every min).

### 5.4 Localization & UI Conventions
- User-visible strings live in the 5 parallel dictionaries under `lang/app/{en,bn,fr,de,es}.json`, validated by `tests/Unit/TranslationParityTest.php`.
- Navigation links in `resources/js/lib/app-navigation.ts` are gated by `useCan()`.
- Data tables use `DataTable` + `useDataTableFilters` + `useTablePreferences` (saved views, density, column visibility).

### 5.5 Quality Gates & Commands
- `composer check` — full gate (`npm run check` + `npm run types:check` + `npm run test` + Pint + PHPStan + Pest).
- `composer check:fix` — auto-fix Pint & Vite+ formatting/lint.
- `composer lint:check` / `composer types:check` / `php artisan test` — PHP-specific gates.
- `npm run check` / `npm run types:check` / `npm run test` / `npm run build` — Frontend checks & Wayfinder/asset compilation.

### 5.6 Authoritative References
- [`AGENTS.md`](../AGENTS.md) — primary architecture, security, queue, audit, and translation rules.
- [`docs/ui-conventions.md`](./ui-conventions.md), [`docs/translations.md`](./translations.md), [`docs/backups.md`](./backups.md), [`docs/testing.md`](./testing.md).
