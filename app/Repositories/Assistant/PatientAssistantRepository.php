<?php

namespace App\Repositories\Assistant;

use App\Enums\AppointmentStatus;
use App\Enums\BedStatus;
use App\Enums\BillStatus;
use App\Enums\ComplaintStatus;
use App\Enums\DataProcessingJobStatus;
use App\Enums\DepartmentStatus;
use App\Enums\DoctorReviewStatus;
use App\Enums\DoctorStatus;
use App\Enums\FollowUpStatus;
use App\Enums\MedicationScheduleStatus;
use App\Enums\MedicineStatus;
use App\Enums\PatientAssistantMessageRole;
use App\Enums\ReminderStatus;
use App\Enums\RoomBookingStatus;
use App\Enums\RoomStatus;
use App\Enums\ServiceStatus;
use App\Enums\UserStatus;
use App\Models\Appointment;
use App\Models\BackupRun;
use App\Models\Bed;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\ClinicSetting;
use App\Models\Complaint;
use App\Models\Consultation;
use App\Models\DataProcessingJob;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\DoctorReview;
use App\Models\Feedback;
use App\Models\FollowUp;
use App\Models\MedicationSchedule;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientAssistantConversation;
use App\Models\PatientAssistantMessage;
use App\Models\PatientReport;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\Refund;
use App\Models\Reminder;
use App\Models\Role;
use App\Models\Room;
use App\Models\RoomBooking;
use App\Models\Service;
use App\Models\User;
use App\Repositories\Contracts\PatientAssistantRepositoryInterface;
use BackedEnum;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\Relation;

class PatientAssistantRepository implements PatientAssistantRepositoryInterface
{
    public function findForUser(User $user): ?PatientAssistantConversation
    {
        return PatientAssistantConversation::query()
            ->where('user_id', $user->id)
            ->with(['messages' => fn (Relation $relation) => $relation->getQuery()->orderBy('id')])
            ->first();
    }

    public function getOrCreateForUser(User $user): PatientAssistantConversation
    {
        return PatientAssistantConversation::query()->firstOrCreate(['user_id' => $user->id]);
    }

    public function findByIdWithMessages(int|string $id): ?PatientAssistantConversation
    {
        return PatientAssistantConversation::query()
            ->with([
                'user:id,name,email',
                'messages' => fn (Relation $relation) => $relation->getQuery()->orderBy('id'),
            ])
            ->find($id);
    }

    /**
     * @return Collection<int, PatientAssistantMessage>
     */
    public function recentMessages(PatientAssistantConversation $conversation, int $limit = 20): Collection
    {
        return $conversation->messages()
            ->latest('id')
            ->limit($limit)
            ->get()
            ->reverse()
            ->values();
    }

    public function createMessage(
        PatientAssistantConversation $conversation,
        PatientAssistantMessageRole $role,
        string $content,
    ): PatientAssistantMessage {
        return $conversation->messages()->create([
            'role' => $role,
            'content' => $content,
        ]);
    }

    /**
     * @return LengthAwarePaginator<int, PatientAssistantConversation>
     */
    public function paginateAll(int $perPage = 20): LengthAwarePaginator
    {
        return PatientAssistantConversation::query()
            ->with(['user:id,name,email', 'latestMessage'])
            ->withCount('messages')
            ->latest('updated_at')
            ->paginate($perPage);
    }

    public function clinicContextFor(User $user): string
    {
        if ($user->isAdmin()) {
            return $this->adminSystemContext();
        }

        return $this->patientClinicContext($user);
    }

    private function patientClinicContext(User $user): string
    {
        $clinicInfo = $this->clinicInfoSummary(includeAdminSettings: false);
        $patientId = Patient::query()->where('user_id', $user->id)->value('id');

        $doctors = Doctor::query()
            ->with([
                'user:id,name',
                'department:id,name',
                'schedules' => fn (Relation $relation) => $relation->getQuery()
                    ->orderBy('weekday')
                    ->orderBy('start_time'),
            ])
            ->where('status', DoctorStatus::ACTIVE)
            ->orderBy('user_id')
            ->get();

        $doctorDetails = $doctors->map(function (Doctor $doctor): string {
            $schedules = $doctor->schedules->map(function ($schedule): string {
                $day = Carbon::now()->startOfWeek(Carbon::SUNDAY)->addDays($schedule->weekday)->format('l');

                return "{$day} {$schedule->start_time}-{$schedule->end_time}";
            });

            $hours = $schedules->isEmpty() ? 'No weekly hours are recorded.' : $schedules->implode('; ');

            return "Dr. {$doctor->user->name}; department: {$doctor->department->name}; visit fee: {$doctor->visit_fee}; schedule: {$hours}";
        })->implode("\n");

        $medications = $patientId === null
            ? new Collection
            : MedicationSchedule::query()
                ->with([
                    'times',
                    'prescriptionItem:id,prescription_id,medicine_name,dose,frequency,duration,instructions',
                ])
                ->where('status', MedicationScheduleStatus::ACTIVE)
                ->whereDate('start_date', '<=', today())
                ->whereDate('end_date', '>=', today())
                ->whereHas(
                    'prescriptionItem.prescription.consultation.appointment',
                    fn (Builder $query) => $query->where('patient_id', $patientId),
                )
                ->orderBy('start_date')
                ->get()
                ->map(function (MedicationSchedule $schedule): string {
                    $item = $schedule->prescriptionItem;
                    $times = $schedule->times->pluck('taking_time')->implode(', ');
                    $instructions = $item->instructions ? "; instructions: {$item->instructions}" : '';

                    return "{$item->medicine_name}, dose: {$item->dose}, frequency: {$item->frequency}, duration: {$item->duration}, scheduled times: {$times}, active through {$schedule->end_date->toDateString()}{$instructions}";
                });

        $doctorDetails = $doctorDetails !== '' ? $doctorDetails : 'No active doctors are currently listed.';
        $medicationDetails = $medications->isEmpty()
            ? ($patientId === null
                ? 'This account has no linked patient record, so no personal medication information is available.'
                : 'No active medication schedules were found for this patient.')
            : $medications->implode("\n");

        return implode("\n\n", array_filter([
            $clinicInfo,
            "Active doctors and clinic schedules:\n{$doctorDetails}",
            "This patient's active prescribed medication schedules:\n{$medicationDetails}",
        ]));
    }

    private function adminSystemContext(): string
    {
        $sections = [
            'Current date: '.CarbonImmutable::today()->toDateString(),
            $this->clinicInfoSummary(includeAdminSettings: true),
            $this->systemNavigationSummary(),
            $this->patientsAndUsersSummary(),
            $this->departmentsAndDoctorsSummary(),
            $this->appointmentsAndClinicalSummary(),
            $this->roomsAndCatalogsSummary(),
            $this->billingSummary(),
            $this->engagementAndSystemSummary(),
        ];

        return implode("\n\n", array_filter($sections));
    }

    private function clinicInfoSummary(bool $includeAdminSettings): string
    {
        $setting = ClinicSetting::query()->first();

        if ($setting === null) {
            return '';
        }

        $lines = [
            'Clinic information:',
            "- Name: {$setting->clinic_name}",
            "- Address: {$setting->address}",
            "- Phone: {$setting->phone}",
            "- Ambulance phone: {$setting->ambulance_phone}",
        ];

        if ($includeAdminSettings) {
            $lines[] = "- Visit reminder lead time: {$setting->visit_reminder_minutes} minutes";
            $lines[] = "- Follow-up reminder lead time: {$setting->followup_reminder_minutes} minutes";
        }

        return implode("\n", $lines);
    }

    private function systemNavigationSummary(): string
    {
        return implode("\n", [
            'LabClinic system modules and navigation options:',
            '- Overview: Dashboard (KPIs, visit activity chart, revenue summary, active queue, follow-ups, admissions, recent bills).',
            '- Operations: Patients, Appointments (queue & check-in), Consultations, Prescriptions, Medication Schedules, Patient Reports, Follow-ups, Room Bookings (admissions & beds), Bills & Invoices, All Sales, Payments & Refunds, Reminders & SMS, Patient Feedback, Doctor Reviews, Complaints.',
            '- Setup: Departments, Doctors, Schedules & Slots (weekly schedules, slots & leaves), Medicines catalog, Rooms & Beds (room types, rooms, beds, blocks), Services Catalog.',
            '- Settings: Users, Roles & Permissions, System Settings (General, Clinic, Backup, Audit log, Developer), Reminder Preferences, Job activity (async exports & imports), Files, Audit Log, AI assistant conversations.',
        ]);
    }

    private function patientsAndUsersSummary(): string
    {
        $totalPatients = Patient::query()->count();
        $newPatients30d = Patient::query()->where('created_at', '>=', CarbonImmutable::now()->subDays(30))->count();
        $linkedPatients = Patient::query()->whereNotNull('user_id')->count();

        $totalUsers = User::query()->count();
        $activeUsers = User::query()->where('status', UserStatus::ACTIVE)->count();
        $suspendedUsers = User::query()->where('status', UserStatus::SUSPENDED)->count();

        $rolesSummary = Role::query()
            ->withCount('users')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role): string => "{$role->name}: {$role->users_count}")
            ->implode(', ');

        return implode("\n", [
            'Patients, users, and roles:',
            "- Total patients: {$totalPatients} ({$newPatients30d} new in last 30 days; {$linkedPatients} linked to portal accounts)",
            "- Total users: {$totalUsers} (active: {$activeUsers}, suspended: {$suspendedUsers})",
            '- Users by role: '.($rolesSummary !== '' ? $rolesSummary : 'None'),
        ]);
    }

    private function departmentsAndDoctorsSummary(): string
    {
        $departments = Department::query()->orderBy('name')->get(['name', 'status']);
        $activeDepartments = $departments->where('status', DepartmentStatus::ACTIVE)->count();
        $departmentList = $departments
            ->map(fn (Department $department): string => "{$department->name} ({$department->status->value})")
            ->implode(', ');

        $doctors = Doctor::query()
            ->with([
                'user:id,name',
                'department:id,name',
                'schedules' => fn (Relation $relation) => $relation->getQuery()
                    ->orderBy('weekday')
                    ->orderBy('start_time'),
            ])
            ->orderBy('id')
            ->get();

        $activeDoctors = $doctors->where('status', DoctorStatus::ACTIVE)->count();
        $doctorLines = $doctors->take(30)->map(function (Doctor $doctor): string {
            $schedules = $doctor->schedules->map(function ($schedule): string {
                $day = Carbon::now()->startOfWeek(Carbon::SUNDAY)->addDays($schedule->weekday)->format('l');

                return "{$day} {$schedule->start_time}-{$schedule->end_time}";
            });

            $hours = $schedules->isEmpty() ? 'no weekly hours' : $schedules->implode('; ');
            $regNo = $doctor->registration_no ? ", reg: {$doctor->registration_no}" : '';

            return "  - Dr. {$doctor->user->name} [{$doctor->status->value}] — {$doctor->department->name}{$regNo}; visit fee: {$doctor->visit_fee}; schedule: {$hours}";
        });

        $lines = [
            'Departments and doctors:',
            "- Departments: {$departments->count()} total ({$activeDepartments} active)".($departmentList !== '' ? " — {$departmentList}" : ''),
            "- Doctors: {$doctors->count()} total ({$activeDoctors} active)",
        ];

        if ($doctorLines->isNotEmpty()) {
            $lines[] = '- Doctor roster:';
            $lines = [...$lines, ...$doctorLines->all()];
        }

        return implode("\n", $lines);
    }

    private function appointmentsAndClinicalSummary(): string
    {
        $today = CarbonImmutable::today();
        $totalAppointments = Appointment::query()->count();
        $todayAppointments = Appointment::query()
            ->whereBetween('requested_at', [$today->startOfDay(), $today->endOfDay()])
            ->count();
        $activeQueue = Appointment::query()
            ->whereIn('status', [
                AppointmentStatus::REQUESTED,
                AppointmentStatus::CONFIRMED,
                AppointmentStatus::CHECKED_IN,
                AppointmentStatus::READY_FOR_DOCTOR,
                AppointmentStatus::IN_CONSULTATION,
            ])
            ->count();

        $statusCounts = Appointment::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $statusBreakdown = collect(AppointmentStatus::cases())
            ->map(function (AppointmentStatus $status) use ($statusCounts): ?string {
                $count = (int) ($statusCounts[$status->value] ?? 0);

                return $count > 0 ? "{$status->value}: {$count}" : null;
            })
            ->filter()
            ->implode(', ');

        $recentAppointments = Appointment::query()
            ->with(['patient:id,name,patient_no', 'doctor.user:id,name', 'doctor.department:id,name'])
            ->orderByDesc('requested_at')
            ->limit(12)
            ->get()
            ->map(function (Appointment $appointment): string {
                $date = $appointment->requested_at->toDateString();
                $queue = $appointment->queue_no !== null ? ", queue #{$appointment->queue_no}" : '';

                return "  - {$date}: {$appointment->patient->name} ({$appointment->patient->patient_no}) with Dr. {$appointment->doctor->user->name} ({$appointment->doctor->department->name}) — {$appointment->status->value}{$queue}";
            });

        $totalConsultations = Consultation::query()->count();
        $consultations30d = Consultation::query()->where('created_at', '>=', CarbonImmutable::now()->subDays(30))->count();
        $totalPrescriptions = Prescription::query()->count();
        $activeMedicationSchedules = MedicationSchedule::query()
            ->where('status', MedicationScheduleStatus::ACTIVE)
            ->whereDate('start_date', '<=', today())
            ->whereDate('end_date', '>=', today())
            ->count();
        $totalPatientReports = PatientReport::query()->count();
        $pendingFollowUpsCount = FollowUp::query()->where('status', FollowUpStatus::PENDING)->count();

        $upcomingFollowUps = FollowUp::query()
            ->with(['consultation.appointment.patient:id,name', 'consultation.appointment.doctor.user:id,name'])
            ->where('status', FollowUpStatus::PENDING)
            ->orderBy('visit_date')
            ->limit(8)
            ->get()
            ->map(function (FollowUp $followUp): string {
                $patientName = $followUp->consultation->appointment->patient->name;
                $doctorName = $followUp->consultation->appointment->doctor->user->name;

                return "  - {$followUp->visit_date->toDateString()}: {$patientName} with Dr. {$doctorName}";
            });

        $lines = [
            'Appointments and clinical operations:',
            "- Appointments: {$totalAppointments} total, {$todayAppointments} scheduled today, {$activeQueue} in active queue",
            '- Appointment statuses: '.($statusBreakdown !== '' ? $statusBreakdown : 'None'),
            "- Clinical records: {$totalConsultations} consultations ({$consultations30d} in last 30 days), {$totalPrescriptions} prescriptions, {$activeMedicationSchedules} active medication schedules, {$totalPatientReports} patient reports",
            "- Pending follow-ups: {$pendingFollowUpsCount}",
        ];

        if ($recentAppointments->isNotEmpty()) {
            $lines[] = '- Recent appointments (latest 12):';
            $lines = [...$lines, ...$recentAppointments->all()];
        }

        if ($upcomingFollowUps->isNotEmpty()) {
            $lines[] = '- Upcoming pending follow-ups (next 8):';
            $lines = [...$lines, ...$upcomingFollowUps->all()];
        }

        return implode("\n", $lines);
    }

    private function roomsAndCatalogsSummary(): string
    {
        $totalRooms = Room::query()->count();
        $availableRooms = Room::query()->where('status', RoomStatus::AVAILABLE)->count();
        $occupiedRooms = Room::query()->where('status', RoomStatus::OCCUPIED)->count();
        $maintenanceRooms = Room::query()->where('status', RoomStatus::MAINTENANCE)->count();

        $totalBeds = Bed::query()->count();
        $availableBeds = Bed::query()->where('status', BedStatus::AVAILABLE)->count();
        $occupiedBeds = Bed::query()->where('status', BedStatus::OCCUPIED)->count();

        $activeBookings = RoomBooking::query()
            ->with(['patient:id,name', 'room.roomType:id,name', 'bed:id,bed_no'])
            ->whereIn('status', [RoomBookingStatus::RESERVED, RoomBookingStatus::CHECKED_IN])
            ->orderBy('starts_at')
            ->limit(10)
            ->get();
        $activeBookingsCount = RoomBooking::query()
            ->whereIn('status', [RoomBookingStatus::RESERVED, RoomBookingStatus::CHECKED_IN])
            ->count();

        $roomLines = Room::query()
            ->with('roomType:id,name')
            ->orderBy('room_no')
            ->limit(25)
            ->get()
            ->map(fn (Room $room): string => "  - Room {$room->room_no} ({$room->roomType->name}) — {$room->status->value}, daily charge: {$room->daily_charge}");

        $activeBookingLines = $activeBookings->map(function (RoomBooking $booking): string {
            $bedInfo = $booking->bed !== null ? ", bed {$booking->bed->bed_no}" : '';

            return "  - {$booking->patient->name}: Room {$booking->room->room_no}{$bedInfo} [{$booking->status->value}], {$booking->starts_at->toDateString()} to {$booking->ends_at->toDateString()}";
        });

        $activeServicesCount = Service::query()->where('status', ServiceStatus::ACTIVE)->count();
        $serviceLines = Service::query()
            ->where('status', ServiceStatus::ACTIVE)
            ->orderBy('name')
            ->limit(30)
            ->get(['name', 'price'])
            ->map(fn (Service $service): string => "{$service->name} ({$service->price})")
            ->implode(', ');

        $activeMedicinesCount = Medicine::query()->where('status', MedicineStatus::ACTIVE)->count();
        $medicineLines = Medicine::query()
            ->where('status', MedicineStatus::ACTIVE)
            ->orderBy('name')
            ->limit(30)
            ->get(['name', 'mrp_price', 'pack_size', 'piece_price'])
            ->map(fn (Medicine $medicine): string => "{$medicine->name} (MRP {$medicine->mrp_price}, pack {$medicine->pack_size}, piece {$medicine->piece_price})")
            ->implode(', ');

        $lines = [
            'Rooms, beds, admissions, and catalogs:',
            "- Rooms: {$totalRooms} total (available: {$availableRooms}, occupied: {$occupiedRooms}, maintenance: {$maintenanceRooms})",
            "- Beds: {$totalBeds} total (available: {$availableBeds}, occupied: {$occupiedBeds})",
            "- Active room bookings/admissions: {$activeBookingsCount}",
        ];

        if ($roomLines->isNotEmpty()) {
            $lines[] = '- Room inventory:';
            $lines = [...$lines, ...$roomLines->all()];
        }

        if ($activeBookingLines->isNotEmpty()) {
            $lines[] = '- Active admissions/bookings:';
            $lines = [...$lines, ...$activeBookingLines->all()];
        }

        $lines[] = "- Active services ({$activeServicesCount}): ".($serviceLines !== '' ? $serviceLines : 'None');
        $lines[] = "- Active medicines ({$activeMedicinesCount}): ".($medicineLines !== '' ? $medicineLines : 'None');

        return implode("\n", $lines);
    }

    private function billingSummary(): string
    {
        $billedItems = (float) BillItem::query()
            ->whereHas('bill', fn (Builder $query) => $query->where('status', '!=', BillStatus::CANCELLED))
            ->selectRaw('COALESCE(SUM(quantity * unit_price), 0) as total')
            ->value('total');

        $discounts = (float) Bill::query()
            ->where('status', '!=', BillStatus::CANCELLED)
            ->sum('discount');

        $totalBilled = max(0.0, $billedItems - $discounts);
        $totalCollected = (float) Payment::query()->sum('amount');
        $totalRefunded = (float) Refund::query()->sum('amount');
        $netCollected = max(0.0, $totalCollected - $totalRefunded);
        $outstanding = max(0.0, $totalBilled - $netCollected);

        $billStatusCounts = Bill::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $billStatusBreakdown = collect(BillStatus::cases())
            ->map(function (BillStatus $status) use ($billStatusCounts): ?string {
                $count = (int) ($billStatusCounts[$status->value] ?? 0);

                return $count > 0 ? "{$status->value}: {$count}" : null;
            })
            ->filter()
            ->implode(', ');

        $openBillsCount = Bill::query()
            ->whereIn('status', [BillStatus::DRAFT, BillStatus::ISSUED, BillStatus::PARTIAL])
            ->count();

        $paymentMethodBreakdown = Payment::query()
            ->selectRaw('method, COALESCE(SUM(amount), 0) as total')
            ->groupBy('method')
            ->get()
            ->map(function (object $row): ?string {
                /** @var object{method: mixed, total: mixed} $row */
                $method = $row->method instanceof BackedEnum ? (string) $row->method->value : (string) $row->method;
                $amount = (float) $row->total;

                return $amount > 0 ? "{$method}: ".number_format($amount, 2, '.', '') : null;
            })
            ->filter()
            ->implode(', ');

        $recentBills = Bill::query()
            ->with('patient:id,name')
            ->orderByDesc('issued_at')
            ->limit(10)
            ->get()
            ->map(fn (Bill $bill): string => "  - {$bill->bill_no} ({$bill->issued_at->toDateString()}): {$bill->patient->name} — {$bill->status->value}");

        $lines = [
            'Billing, sales, payments, and refunds:',
            '- Total billed (net of discounts): '.number_format($totalBilled, 2, '.', ''),
            '- Total collected: '.number_format($totalCollected, 2, '.', '').' | Total refunded: '.number_format($totalRefunded, 2, '.', '').' | Net collected: '.number_format($netCollected, 2, '.', ''),
            '- Outstanding balance: '.number_format($outstanding, 2, '.', '')." | Open bills: {$openBillsCount}",
            '- Bill statuses: '.($billStatusBreakdown !== '' ? $billStatusBreakdown : 'None'),
            '- Payments by method: '.($paymentMethodBreakdown !== '' ? $paymentMethodBreakdown : 'None'),
        ];

        if ($recentBills->isNotEmpty()) {
            $lines[] = '- Recent bills (latest 10):';
            $lines = [...$lines, ...$recentBills->all()];
        }

        return implode("\n", $lines);
    }

    private function engagementAndSystemSummary(): string
    {
        $reminderCounts = Reminder::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $remindersSummary = collect(ReminderStatus::cases())
            ->map(function (ReminderStatus $status) use ($reminderCounts): ?string {
                $count = (int) ($reminderCounts[$status->value] ?? 0);

                return $count > 0 ? "{$status->value}: {$count}" : null;
            })
            ->filter()
            ->implode(', ');

        $feedbackCount = Feedback::query()->count();
        $feedbackAvg = $feedbackCount > 0 ? number_format((float) Feedback::query()->avg('rating'), 2, '.', '') : 'N/A';

        $reviewsCount = DoctorReview::query()->count();
        $pendingReviewsCount = DoctorReview::query()->where('status', DoctorReviewStatus::PENDING)->count();
        $reviewsAvg = $reviewsCount > 0 ? number_format((float) DoctorReview::query()->avg('rating'), 2, '.', '') : 'N/A';

        $openComplaints = Complaint::query()
            ->whereIn('status', [ComplaintStatus::OPEN, ComplaintStatus::IN_PROGRESS])
            ->count();
        $resolvedComplaints = Complaint::query()
            ->whereIn('status', [ComplaintStatus::RESOLVED, ComplaintStatus::CLOSED])
            ->count();

        $openComplaintLines = Complaint::query()
            ->with(['appointment.patient:id,name', 'appointment.doctor.user:id,name'])
            ->whereIn('status', [ComplaintStatus::OPEN, ComplaintStatus::IN_PROGRESS])
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(function (Complaint $complaint): string {
                $patientName = $complaint->appointment->patient->name;
                $doctorName = $complaint->appointment->doctor->user->name;
                $excerpt = str($complaint->message)->squish()->limit(120)->toString();

                return "  - [{$complaint->status->value}] {$patientName} (Dr. {$doctorName}): {$excerpt}";
            });

        $activeJobs = DataProcessingJob::query()
            ->whereIn('status', [DataProcessingJobStatus::PENDING, DataProcessingJobStatus::PROCESSING])
            ->count();
        $failedJobs = DataProcessingJob::query()
            ->where('status', DataProcessingJobStatus::FAILED)
            ->count();

        $latestBackup = BackupRun::query()->latest('id')->first();
        $backupSummary = $latestBackup !== null
            ? "{$latestBackup->type->value} ({$latestBackup->status->value}) at ".($latestBackup->completed_at ?? $latestBackup->started_at ?? $latestBackup->created_at)?->toDateTimeString()
            : 'No backups recorded yet';

        $lines = [
            'Reminders, feedback, complaints, and system status:',
            '- Reminders: '.($remindersSummary !== '' ? $remindersSummary : 'None'),
            "- Patient feedback: {$feedbackCount} total (avg rating: {$feedbackAvg}/5)",
            "- Doctor reviews: {$reviewsCount} total ({$pendingReviewsCount} pending moderation, avg rating: {$reviewsAvg}/5)",
            "- Complaints: {$openComplaints} open/in-progress, {$resolvedComplaints} resolved/closed",
            "- Data processing jobs: {$activeJobs} active, {$failedJobs} failed",
            "- Latest backup run: {$backupSummary}",
        ];

        if ($openComplaintLines->isNotEmpty()) {
            $lines[] = '- Open complaints (latest 5):';
            $lines = [...$lines, ...$openComplaintLines->all()];
        }

        return implode("\n", $lines);
    }
}
