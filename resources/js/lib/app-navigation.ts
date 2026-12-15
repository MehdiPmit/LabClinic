import {
    Activity,
    AlarmClock,
    BedDouble,
    BellRing,
    BriefcaseMedical,
    Building2,
    CalendarCheck,
    CalendarClock,
    CalendarPlus,
    CalendarRange,
    ClipboardList,
    CreditCard,
    FileSpreadsheet,
    FileText,
    FolderOpen,
    HeartPulse,
    History,
    LayoutGrid,
    MessageSquareHeart,
    MessageSquareWarning,
    MessagesSquare,
    Pill,
    Receipt,
    Send,
    Settings,
    ShieldCheck,
    Star,
    Stethoscope,
    Users,
} from 'lucide-react';
import type { TranslationHook } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index as activityIndex } from '@/routes/activity';
import { index as patientAssistantAdminIndex } from '@/routes/admin/patient-assistant';
import { edit as backupSettingsEdit } from '@/routes/admin/settings/backup';
import { edit as clinicSettingsEdit } from '@/routes/admin/settings/clinic';
import { edit as developerSettingsEdit } from '@/routes/admin/settings/developer';
import { edit as settingsEdit } from '@/routes/admin/settings/general';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as billsIndex } from '@/routes/bills';
import { index as complaintsIndex } from '@/routes/complaints';
import { index as consultationsIndex } from '@/routes/consultations';
import { index as departmentsIndex } from '@/routes/departments';
import { index as doctorReviewsIndex } from '@/routes/doctor-reviews';
import { index as doctorSlotsIndex } from '@/routes/doctor-slots';
import { index as doctorsIndex } from '@/routes/doctors';
import { index as feedbackIndex } from '@/routes/feedback';
import { index as filesIndex } from '@/routes/files';
import { index as followUpsIndex } from '@/routes/follow-ups';
import { index as medicationSchedulesIndex } from '@/routes/medication-schedules';
import { index as medicinesIndex } from '@/routes/medicines';
import { index as patientReportsIndex } from '@/routes/patient-reports';
import { index as patientsIndex } from '@/routes/patients';
import { index as paymentsIndex } from '@/routes/payments';
import { index as prescriptionsIndex } from '@/routes/prescriptions';
import { index as reminderPreferencesIndex } from '@/routes/reminder-preferences';
import { index as remindersIndex } from '@/routes/reminders';
import { index as rolesIndex } from '@/routes/roles';
import { index as roomBookingsIndex } from '@/routes/room-bookings';
import { index as roomsIndex } from '@/routes/rooms';
import { index as salesIndex } from '@/routes/sales';
import { index as servicesIndex } from '@/routes/services';
import { index as usersIndex } from '@/routes/users';
import type { NavGroup, NavItem } from '@/types';

type Options = {
    can: (permission: string) => boolean;
    t: TranslationHook['t'];
    activeJobs: number;
};

/**
 * The single, permission-gated navigation definition shared by the
 * sidebar and the command palette so the two can never drift.
 */
export function buildAppNavigation({
    can,
    t,
    activeJobs,
}: Options): NavGroup[] {
    // ── 1. Operations (daily clinic workflow, care, billing & engagement) ────
    const operations: NavItem[] = [];

    if (can('patient.view.all')) {
        operations.push({
            title: t('Patients'),
            href: patientsIndex(),
            icon: HeartPulse,
        });
    }

    if (can('appointment.view') || can('appointment.view.all')) {
        operations.push({
            title: t('Appointments'),
            href: appointmentsIndex(),
            icon: CalendarCheck,
        });
    }

    if (can('consultation.view') || can('consultation.view.all')) {
        operations.push({
            title: t('Consultations'),
            href: consultationsIndex(),
            icon: ClipboardList,
        });
    }

    if (can('prescription.view') || can('prescription.view.all')) {
        operations.push({
            title: t('Prescriptions'),
            href: prescriptionsIndex(),
            icon: FileText,
        });
    }

    if (can('medication-schedule.view.all')) {
        operations.push({
            title: t('Medication Schedules'),
            href: medicationSchedulesIndex(),
            icon: AlarmClock,
        });
    }

    if (can('patient-report.view') || can('patient-report.view.all')) {
        operations.push({
            title: t('Patient Reports'),
            href: patientReportsIndex(),
            icon: FileSpreadsheet,
        });
    }

    if (can('follow-up.view.all')) {
        operations.push({
            title: t('Follow-ups'),
            href: followUpsIndex(),
            icon: CalendarPlus,
        });
    }

    if (can('room-booking.view.all')) {
        operations.push({
            title: t('Room Bookings'),
            href: roomBookingsIndex(),
            icon: CalendarRange,
        });
    }

    if (can('bill.view') || can('bill.view.all')) {
        operations.push({
            title: t('Bills & Invoices'),
            href: billsIndex(),
            icon: Receipt,
        });
    }

    if (can('bill.view.all')) {
        operations.push({
            title: t('All Sales'),
            href: salesIndex(),
            icon: Pill,
        });
    }

    if (can('payment.view.all')) {
        operations.push({
            title: t('Payments & Refunds'),
            href: paymentsIndex(),
            icon: CreditCard,
        });
    }

    if (can('reminder.view.all')) {
        operations.push({
            title: t('Reminders & SMS'),
            href: remindersIndex(),
            icon: Send,
        });
    }

    if (can('feedback.view') || can('feedback.view.all')) {
        operations.push({
            title: t('Patient Feedback'),
            href: feedbackIndex(),
            icon: MessageSquareHeart,
        });
    }

    if (can('doctor-review.view') || can('doctor-review.view.all')) {
        operations.push({
            title: t('Doctor Reviews'),
            href: doctorReviewsIndex(),
            icon: Star,
        });
    }

    if (can('complaint.view') || can('complaint.view.all')) {
        operations.push({
            title: t('Complaints'),
            href: complaintsIndex(),
            icon: MessageSquareWarning,
        });
    }

    // ── 2. Setup (departments, doctors, schedules, rooms & catalogs) ─────────
    const setup: NavItem[] = [];

    if (can('department.view')) {
        setup.push({
            title: t('Departments'),
            href: departmentsIndex(),
            icon: Building2,
        });
    }

    if (can('doctor.view')) {
        setup.push({
            title: t('Doctors'),
            href: doctorsIndex(),
            icon: Stethoscope,
        });
    }

    if (can('doctor.view') || can('doctor.manage-schedule')) {
        setup.push({
            title: t('Schedules & Slots'),
            href: doctorSlotsIndex(),
            icon: CalendarClock,
        });
    }

    if (can('medicine.view')) {
        setup.push({
            title: t('Medicines'),
            href: medicinesIndex(),
            icon: Pill,
        });
    }

    if (can('room.view')) {
        setup.push({
            title: t('Rooms & Beds'),
            href: roomsIndex(),
            icon: BedDouble,
        });
    }

    if (can('service.view')) {
        setup.push({
            title: t('Services Catalog'),
            href: servicesIndex(),
            icon: BriefcaseMedical,
        });
    }

    // ── 3. Settings (access control, system settings, workspace & audit) ─────
    const settings: NavItem[] = [];

    if (can('user.view.all')) {
        settings.push({
            title: t('Users'),
            href: usersIndex(),
            icon: Users,
        });
    }

    if (can('role.view.all')) {
        settings.push({
            title: t('Roles & Permissions'),
            href: rolesIndex(),
            icon: ShieldCheck,
        });
    }

    const systemSettingsHref = can('settings.view')
        ? settingsEdit()
        : can('backup.view')
          ? backupSettingsEdit()
          : can('developer.view')
            ? developerSettingsEdit()
            : can('clinic-setting.view')
              ? clinicSettingsEdit()
              : null;

    if (systemSettingsHref !== null) {
        settings.push({
            title: t('System Settings'),
            href: systemSettingsHref,
            icon: Settings,
        });
    }

    if (can('reminder-preference.view.all')) {
        settings.push({
            title: t('Reminder Preferences'),
            href: reminderPreferencesIndex(),
            icon: BellRing,
        });
    }

    if (can('data-processing.view') || can('data-processing.view.all')) {
        settings.push({
            title: t('Job activity'),
            href: activityIndex(),
            icon: Activity,
            badge: activeJobs,
        });
    }

    if (can('file.view')) {
        settings.push({
            title: t('Files'),
            href: filesIndex(),
            icon: FolderOpen,
        });
    }

    if (can('audit.view') || can('audit.view.all')) {
        settings.push({
            title: t('Audit Log'),
            href: auditLogsIndex(),
            icon: History,
        });
    }

    if (can('patient-assistant.view.all')) {
        settings.push({
            title: t('AI assistant conversations'),
            href: patientAssistantAdminIndex(),
            icon: MessagesSquare,
        });
    }

    const groups: NavGroup[] = [
        {
            title: t('Overview'),
            items: [
                {
                    title: t('Dashboard'),
                    href: dashboard(),
                    icon: LayoutGrid,
                },
            ],
        },
    ];

    if (operations.length > 0) {
        groups.push({ title: t('Operations'), items: operations });
    }

    if (setup.length > 0) {
        groups.push({ title: t('Setup'), items: setup });
    }

    if (settings.length > 0) {
        groups.push({ title: t('Settings'), items: settings });
    }

    return groups;
}
