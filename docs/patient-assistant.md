# Clinic & Patient AI Assistant

The assistant uses Laravel's AI SDK with Groq. Configure `GROQ_API_KEY`
in the server environment before enabling chat. `GROQ_MODEL` defaults to
`openai/gpt-oss-20b`. Set it to a model available to your Groq account if needed.

For an existing installation, run the application migrations, then sync the
permissions and system-role grants:

```sh
php artisan migrate --force
php artisan permission:sync
php artisan db:seed --class=RoleSeeder
```

## Patient / Standard Mode

Any signed-in non-admin user can ask about clinic contact details, active
doctors, weekly schedules, and recorded visit fees. Medication schedules are
included only when the account is linked to a patient record, and only that
patient's active prescriptions are used. The assistant does not diagnose or
change treatment. It sends the user's question and relevant prescription details
to Groq, without account or profile identity.

## Admin Mode

When a `Super Admin` or `Admin` user is signed in, the assistant switches to
**Admin mode** and receives a live operational snapshot covering the full
LabClinic system — clinic settings, navigation modules, patients, users/roles,
departments, doctors/schedules, appointments/queue, consultations,
prescriptions, follow-ups, rooms/beds/admissions, services and medicines
catalogs, billing/payments/refunds, reminders, feedback, doctor reviews,
complaints, background jobs, and latest backup status.

Chat history is stored by account, and users with `patient-assistant.view.all`
can review all conversations.

Before enabling the feature, confirm Groq's data handling terms meet the
clinic's privacy and regulatory requirements.
