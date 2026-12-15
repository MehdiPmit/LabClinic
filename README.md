diff --git a/root/LabClinic/README.md b/root/LabClinic/README.md
index 0000000..0000000 100644
--- a/root/LabClinic/README.md
+++ b/root/LabClinic/README.md
@@ -1,109 +1,143 @@
-# Laravel React Inertia Starter Kit
+# LabClinic
 
-[![Tests](https://github.com/AHS12/laravel-react-inertia-starter-kit/actions/workflows/tests.yml/badge.svg)](https://github.com/AHS12/laravel-react-inertia-starter-kit/actions/workflows/tests.yml)
-[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
 ![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)
-![Node](https://img.shields.io/badge/Node-%5E20.19%20%7C%7C%20%3E%3D22-339933?logo=nodedotjs&logoColor=white)
+![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
+![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
+![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
 
-A **production-ready Laravel + Inertia/React starter kit**: authentication
-(Fortify, 2FA, passkeys), RBAC, user/role management, settings, notifications,
-media, an async export/import Data Processing Center, a full audit trail,
-scheduled backups with optional S3/R2 off-site storage, a first-run setup
-wizard and developer tools — wired together with a strict Service–Repository
-architecture so product work can start on day one. Ships with 5-language
-internationalization (English, Bangla, French, German, Spanish).
+LabClinic is a full-featured clinic management system built with Laravel,
+Inertia, and React. It brings patient records, appointments, clinical
+workflows, doctors, rooms, billing, reminders, feedback, QR codes, and
+administration into one role-based application.
 
-<!-- 📸 Screenshots: drop the two images into docs/images/ as
-     screenshot-1.png and screenshot-2.png (or update the paths below). -->
+## Features
 
-<p align="center">
-  <img src="docs/images/screenshot-1.png" alt="Application screenshot 1" width="49%">
-&nbsp;
-  <img src="docs/images/screenshot-2.png" alt="Application screenshot 2" width="49%">
-</p>
+- **Patients** — registration, search, profiles, reports, and duplicate-match reviews
+- **Appointments** — scheduling and appointment history
+- **Doctors** — departments, profiles, schedules, leave, and available slots
+- **Clinical care** — consultations, prescriptions, medicines, medication schedules,
+  follow-ups, and patient reports
+- **Rooms** — room types, beds, room blocks, and bookings
+- **Billing** — services, bills, payments, sales, and refunds
+- **Reminders** — patient reminder preferences and scheduled follow-up notifications
+- **Patient assistant** — patient-facing conversations and administrative review
+- **Feedback** — complaints and doctor reviews
+- **QR codes** — generation and verification
+- **Administration** — users, invitations, roles, permissions, clinic settings,
+  notifications, audit logs, exports, imports, backups, and file management
+- **Security** — Fortify authentication, email verification, two-factor
+  authentication, passkeys, and role/permission authorization
 
-## Highlights
+## Technology
 
-- **Fortify authentication** — registration, email verification, password
-  reset, two-factor auth and passkeys
-- **RBAC** — Super Admin / Admin / Member system roles with a permission
-  registry
-- **User & role management**, including email invitations
-- **Settings** — general, mail, appearance, per-user profile and security
-- **Notifications** — in-app notification center with per-user preferences
-- **Media & file uploads** via `spatie/laravel-medialibrary`
-- **Audit trail** — "who did what" logging, browsable at `/audit-logs`, with
-  retention settings and export
-- **Async exports & imports** — a Data Processing Center (`/activity`)
-  tracking queued jobs with live progress and artifact download
-- **Scheduled backups** — `spatie/laravel-backup` with a settings-driven
-  schedule, run history, health checks and an optional S3/R2 off-site
-  destination ([docs/backups.md](docs/backups.md))
-- **Developer tooling** — Telescope, Pulse, Horizon and health checks
-- **First-run browser installer** at `/setup` — configure everything without
-  touching `.env` by hand
-- **Internationalization** — 5 locales out of the box
+| Area | Technology |
+| --- | --- |
+| Backend | Laravel 13, PHP 8.3+, Service–Repository architecture |
+| Frontend | Inertia 3, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
+| Database | PostgreSQL, MySQL/MariaDB, or SQLite |
+| Queue | Laravel Queue with database/file/Redis drivers |
+| Authentication | Laravel Fortify |
+| Documents | DOMPDF |
+| Reports | Maatwebsite Excel |
 
-## Tech stack
+## Quick start
 
-| Layer       | Technology                                                   |
-| ----------- | ------------------------------------------------------------ |
-| Backend     | Laravel, PHP 8.3+ (Service–Repository architecture)          |
-| Frontend    | Inertia + React 19 + TypeScript, Tailwind CSS 4, shadcn/ui   |
-| Database    | PostgreSQL (recommended), MySQL/MariaDB, or SQLite           |
-| Cache/Queue | Redis when available, otherwise file/database drivers        |
-| Auth        | Laravel Fortify                                              |
-| Exports     | maatwebsite/excel, queued jobs                               |
+### Requirements
 
-## Quick start
+- PHP 8.3 or newer
+- Composer 2
+- Node.js `^20.19.0 || >=22.12.0`
+- npm
+- PostgreSQL, MySQL/MariaDB, or SQLite
 
-Requirements: PHP 8.3+, Composer 2, Node.js `^20.19.0 || >=22.12.0`, and a
-database (SQLite works with zero setup).
+### Installation
 
 ```sh
-git clone https://github.com/AHS12/laravel-react-inertia-starter-kit.git
-cd laravel-react-inertia-starter-kit
-composer setup     # deps, .env, key, drivers, migrate + seed, assets
-composer run dev   # server + queue worker + Vite
+git clone https://github.com/MehdiPmit/LabClinic.git
+cd LabClinic
+cp .env.example .env
+composer install
+npm install
+php artisan key:generate
+php artisan migrate --seed
+composer run dev
 ```
 
-Open <http://localhost:8000> and log in with the seeded super admin
-(local/testing only):
+For a guided setup, run `composer run dev` and open
+<http://localhost:8000/setup>. The browser installer can configure the database,
+environment drivers, migrations, and the initial administrator account.
+
+In local environments, the database seed creates this test account:
 
-```
+```text
 Email:    superadmin@example.test
 Password: 123456
 ```
 
-Prefer a guided setup? Serve the app and open **`/setup`** — the browser
-installer walks through environment checks, database configuration,
-migrations, driver detection and super admin creation.
+The non-interactive setup command can be used instead:
+
+```sh
+composer setup
+composer run dev
+```
+
+## Project structure
+
+```text
+app/
+├── Http/Controllers/   Thin HTTP endpoints
+├── Services/           Business logic and transactions
+├── Repositories/       Database access
+├── DTOs/               Typed service inputs
+├── Models/             Eloquent models
+├── Policies/           Authorization rules
+└── Jobs/               Queued background work
+
+resources/js/
+├── pages/              Inertia React pages
+├── components/         Reusable UI components
+├── layouts/            Application layouts
+└── lib/                Frontend utilities
 
-> Local dev is even smoother with a tool like **Laravel Herd**,
-> **Lerd**, **Laragon** or **EnvKit** — see
-> [docs/installation.md](docs/installation.md).
+routes/                 Web route modules
+database/migrations/    Database schema
+database/seeders/       Initial data and demo data
+tests/                  Backend and frontend tests
+docs/                   Setup and architecture guides
+```
 
 ## Documentation
 
-Full guides live in [`docs/`](docs/README.md):
+Detailed guides are available in [`docs/README.md`](docs/README.md):
+
+- [Getting started](docs/getting-started.md)
+- [Installation](docs/installation.md)
+- [Configuration](docs/configuration.md)
+- [Architecture](docs/architecture.md)
+- [Testing](docs/testing.md)
+- [Backups](docs/backups.md)
+- [Patient assistant](docs/patient-assistant.md)
+- [Troubleshooting](docs/troubleshooting.md)
+
+## Development
+
+Run the full project quality gate before submitting changes:
+
+```sh
+composer check
+```
 
-| Guide                                            | What it covers                          |
-| ------------------------------------------------ | --------------------------------------- |
-| [Getting started](docs/getting-started.md)        | Install, boot, first login               |
-| [Installation](docs/installation.md)              | Setup details + local env tools          |
-| [Configuration](docs/configuration.md)            | `.env`, drivers & Redis, mail, queues    |
-| [Backups](docs/backups.md)                        | Scheduled backups, S3/R2 destinations, restore runbook |
-| [Architecture](docs/architecture.md)              | Service–Repository, project structure    |
-| [Testing](docs/testing.md)                        | Pest, the quality gate, git hooks        |
-| [Translations](docs/translations.md)              | The 5-locale i18n layer                  |
-| [Troubleshooting](docs/troubleshooting.md)        | Common problems and fixes                |
+Useful individual commands:
 
-## Contributing
+```sh
+npm run check        # frontend formatting and lint
+npm run types:check  # TypeScript validation
+npm run test         # frontend tests
+php artisan test     # backend tests
+```
 
-Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for the
-workflow, conventions and the required quality gate (`composer check`).
-Please note our [Code of Conduct](CODE_OF_CONDUCT.md). Security
-vulnerabilities are handled privately — see [SECURITY.md](SECURITY.md).
+Contributions should follow [CONTRIBUTING.md](CONTRIBUTING.md). Security
+issues should be reported according to [SECURITY.md](SECURITY.md).
 
 ## License
