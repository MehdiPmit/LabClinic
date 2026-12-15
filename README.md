
# LabClinic

A modern Clinic Management System built with Laravel, Inertia.js, and React. LabClinic simplifies patient management, clinical operations, appointments, billing, and administration through a centralized platform.

![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

### Patient Management
- Patient registration and profiles
- Patient search and medical history
- Duplicate patient detection and review
- Medical reports and attachments

### Doctor Management
- Departments and specialties
- Doctor profiles
- Doctor schedules and leaves
- Appointment slot generation

### Appointment Management
- Appointment booking
- Walk-in registration
- Patient triage
- Appointment status and history

### Clinical Management
- Consultations and diagnosis
- Digital prescriptions
- Medicine catalog
- Medication schedules
- Patient reports
- Follow-up management

### Inpatient Management
- Room types, rooms, and beds
- Room availability and blocking
- Patient admission and discharge
- Inpatient medication and services

### Billing & Payments
- Service and pricing management
- Invoice generation
- Point of Sale (POS)
- Payment collection
- Partial and full refunds

### Patient Communication
- SMS reminders
- Medication and follow-up reminders
- In-app notifications
- Patient feedback
- Doctor reviews
- Complaint management

### AI Patient Assistant
- AI-powered patient conversations
- Conversation history
- Administrative conversation review

### Administration
- User management
- Roles and permissions
- User invitations
- Clinic and system settings
- Data import and export
- File and media management
- Audit logs
- Automated backups
- Developer tools

### Security
- Secure authentication
- Email verification
- Password recovery
- Two-factor authentication (2FA)
- WebAuthn passkeys
- Role-based access control (RBAC)
- QR code generation and verification
- System activity logging

## Technology Stack

| Layer | Technology |
| --- | --- |
| Backend | Laravel 13, PHP |
| Frontend | React 19, Inertia.js 3 |
| Language | PHP, TypeScript |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui |
| Database | PostgreSQL, MySQL, MariaDB, SQLite |
| Architecture | Service–Repository Pattern |
| Authentication | Laravel Fortify |
| Authorization | Spatie Laravel Permission |
| Queue | Laravel Queue, Redis / Database |
| Cache | Redis / File / Database |
| PDF Generation | DOMPDF |
| Excel Import/Export | Maatwebsite Excel |
| File Management | Spatie Media Library |
| Backup | Spatie Laravel Backup |
| AI Integration | Groq |
| Testing | Pest, Laravel Testing |

## Requirements

- PHP 8.3 or higher (subject to Laravel compatibility)
- Composer 2
- Node.js 20.19+ or 22.12+ on supported release lines
- npm
- Git
- PostgreSQL, MySQL, MariaDB, or SQLite

## Installation

### 1. Clone the repository

```sh
git clone https://github.com/MehdiPmit/LabClinic.git
cd LabClinic
```

### 2. Install dependencies

```sh
composer install
npm install
```

### 3. Configure environment

```sh
cp .env.example .env
php artisan key:generate
```

Configure your database credentials in the `.env` file.

### 4. Run database migrations

```sh
php artisan migrate --seed
```

### 5. Start the application

```sh
composer run dev
```

Open the application:

http://localhost:8000

## Quick Installation

Alternatively, use the automated setup command:

```sh
git clone https://github.com/MehdiPmit/LabClinic.git
cd LabClinic
composer install
composer setup
composer run dev
```

## Setup Wizard

LabClinic includes a browser-based installation wizard.

Open:

http://localhost:8000/setup

The setup wizard supports:

- Environment configuration
- Database connection
- Application key generation
- System driver configuration
- Database migration
- Administrator account creation

## Demo Credentials

For local development and testing only.

| Field | Value |
| --- | --- |
| Email | superadmin@example.test |
| Password | 123456 |

Never use these credentials in production.

## System Architecture

LabClinic follows the Service–Repository architecture to maintain separation of concerns, scalability, and code maintainability.

```text
Request
   |
Controller
   |
Service
   |
Repository
   |
Model
   |
Database
```

## Project Structure

```text
LabClinic/
├── app/
│   ├── DTOs/
│   ├── Http/
│   │   └── Controllers/
│   ├── Jobs/
│   ├── Models/
│   ├── Policies/
│   ├── Repositories/
│   └── Services/
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   └── seeders/
├── public/
├── resources/
│   └── js/
│       ├── components/
│       ├── layouts/
│       ├── lib/
│       └── pages/
├── routes/
├── storage/
├── tests/
├── docs/
├── .env.example
├── composer.json
├── package.json
└── README.md
```

## Development Commands

| Command | Description |
| --- | --- |
| `composer setup` | Automated project setup |
| `composer run dev` | Start development environment |
| `composer check` | Run project quality checks |
| `php artisan migrate` | Run database migrations |
| `php artisan db:seed` | Seed database |
| `php artisan test` | Run backend tests |
| `npm run dev` | Start frontend development |
| `npm run build` | Build frontend assets |
| `npm run check` | Run frontend code checks |
| `npm run types:check` | Check TypeScript types |
| `npm run test` | Run frontend tests |

## Queue & Scheduler

Start the queue worker:

```sh
php artisan queue:work
```

Start the local scheduler:

```sh
php artisan schedule:work
```

Queue workers and the scheduler support background processing, reminders, imports, exports, notifications, and automated backups.

## Internationalization

LabClinic supports multiple languages:

- English
- Bangla
- French
- German
- Spanish

## Documentation

- [Getting Started](docs/getting-started.md)
- [Installation](docs/installation.md)
- [Configuration](docs/configuration.md)
- [Architecture](docs/architecture.md)
- [Testing](docs/testing.md)
- [Backups](docs/backups.md)
- [Patient Assistant](docs/patient-assistant.md)
- [Translations](docs/translations.md)
- [Troubleshooting](docs/troubleshooting.md)

## Production Deployment

Before deploying to production:

- Configure the production environment
- Set `APP_ENV=production`
- Set `APP_DEBUG=false`
- Configure database, mail, queue, and storage
- Remove or disable demo credentials
- Configure HTTPS and scheduled backups
- Configure persistent queue workers and scheduler
- Point the web server document root to `public/`

```sh
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan storage:link
php artisan optimize
```

## Contributing

Contributions are welcome. Please follow the guidelines in [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

Report security vulnerabilities according to [SECURITY.md](SECURITY.md).

## License

LabClinic is open-source software licensed under the [MIT License](LICENSE).
