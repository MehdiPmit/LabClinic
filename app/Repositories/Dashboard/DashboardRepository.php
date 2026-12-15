<?php

namespace App\Repositories\Dashboard;

use App\Enums\AppointmentStatus;
use App\Enums\BedStatus;
use App\Enums\BillStatus;
use App\Enums\DoctorStatus;
use App\Enums\FollowUpStatus;
use App\Enums\RoomBookingStatus;
use App\Enums\RoomStatus;
use App\Models\Appointment;
use App\Models\Bed;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Consultation;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\FollowUp;
use App\Models\Patient;
use App\Models\PatientReport;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\Refund;
use App\Models\Room;
use App\Models\RoomBooking;
use App\Repositories\Contracts\DashboardRepositoryInterface;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Collection;

class DashboardRepository implements DashboardRepositoryInterface
{
    public function countPatients(): int
    {
        return Patient::query()->count();
    }

    public function countPatientsCreatedSince(CarbonInterface $since): int
    {
        return Patient::query()
            ->where('created_at', '>=', $since)
            ->count();
    }

    public function countActiveAppointments(): int
    {
        return Appointment::query()
            ->whereIn('status', [
                AppointmentStatus::REQUESTED,
                AppointmentStatus::CONFIRMED,
                AppointmentStatus::CHECKED_IN,
                AppointmentStatus::READY_FOR_DOCTOR,
                AppointmentStatus::IN_CONSULTATION,
            ])
            ->count();
    }

    public function countAppointmentsOnDate(CarbonInterface $date): int
    {
        $start = $date->copy()->startOfDay();
        $end = $date->copy()->endOfDay();

        return Appointment::query()
            ->whereBetween('requested_at', [$start, $end])
            ->count();
    }

    public function countActiveDoctors(): int
    {
        return Doctor::query()
            ->where('status', DoctorStatus::ACTIVE)
            ->count();
    }

    public function countDepartments(): int
    {
        return Department::query()->count();
    }

    public function countPendingFollowUps(): int
    {
        return FollowUp::query()
            ->where('status', FollowUpStatus::PENDING)
            ->count();
    }

    public function roomOccupancySummary(): array
    {
        $totalRooms = Room::query()->count();
        $occupiedRooms = Room::query()
            ->where('status', RoomStatus::OCCUPIED)
            ->count();
        $totalBeds = Bed::query()->count();
        $occupiedBeds = Bed::query()
            ->where('status', BedStatus::OCCUPIED)
            ->count();
        $activeBookings = RoomBooking::query()
            ->whereIn('status', [
                RoomBookingStatus::RESERVED,
                RoomBookingStatus::CHECKED_IN,
            ])
            ->count();

        return [
            'occupied_rooms' => $occupiedRooms,
            'total_rooms' => $totalRooms,
            'occupied_beds' => $occupiedBeds,
            'total_beds' => $totalBeds,
            'active_bookings' => $activeBookings,
        ];
    }

    public function billingSummary(): array
    {
        $billedItems = (float) BillItem::query()
            ->whereHas('bill', fn ($query) => $query->where('status', '!=', BillStatus::CANCELLED))
            ->selectRaw('COALESCE(SUM(quantity * unit_price), 0) as total')
            ->value('total');

        $discounts = (float) Bill::query()
            ->where('status', '!=', BillStatus::CANCELLED)
            ->sum('discount');

        $totalCollected = (float) Payment::query()->sum('amount');
        $totalRefunded = (float) Refund::query()->sum('amount');

        $openBillsCount = Bill::query()
            ->whereIn('status', [
                BillStatus::DRAFT,
                BillStatus::ISSUED,
                BillStatus::PARTIAL,
            ])
            ->count();

        return [
            'total_billed' => max(0.0, $billedItems - $discounts),
            'total_collected' => $totalCollected,
            'total_refunded' => $totalRefunded,
            'open_bills_count' => $openBillsCount,
        ];
    }

    public function dailyVisitActivity(CarbonInterface $from, CarbonInterface $to): array
    {
        $start = CarbonImmutable::instance($from)->startOfDay();
        $end = CarbonImmutable::instance($to)->endOfDay();

        $days = [];
        for ($cursor = $start; $cursor->lte($end); $cursor = $cursor->addDay()) {
            $days[$cursor->toDateString()] = [
                'date' => $cursor->toDateString(),
                'appointments' => 0,
                'consultations' => 0,
            ];
        }

        $appointments = Appointment::query()
            ->whereBetween('requested_at', [$start, $end])
            ->get(['requested_at']);

        foreach ($appointments as $appointment) {
            $key = CarbonImmutable::parse($appointment->requested_at)->toDateString();
            if (isset($days[$key])) {
                $days[$key]['appointments']++;
            }
        }

        $consultations = Consultation::query()
            ->whereBetween('created_at', [$start, $end])
            ->get(['created_at']);

        foreach ($consultations as $consultation) {
            if ($consultation->created_at === null) {
                continue;
            }
            $key = CarbonImmutable::parse($consultation->created_at)->toDateString();
            if (isset($days[$key])) {
                $days[$key]['consultations']++;
            }
        }

        return array_values($days);
    }

    public function appointmentStatusBreakdown(): array
    {
        $counts = Appointment::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $result = [];
        foreach (AppointmentStatus::cases() as $status) {
            $count = (int) ($counts[$status->value] ?? 0);
            if ($count > 0) {
                $result[] = [
                    'status' => $status->value,
                    'count' => $count,
                ];
            }
        }

        return $result;
    }

    public function paymentMethodBreakdown(): array
    {
        $rows = Payment::query()
            ->selectRaw('method, COALESCE(SUM(amount), 0) as total')
            ->groupBy('method')
            ->get();

        $result = [];
        foreach ($rows as $row) {
            /** @var object{method: mixed, total: mixed} $row */
            $methodValue = $row->method instanceof \BackedEnum
                ? (string) $row->method->value
                : (string) $row->method;

            $amount = (float) $row->total;
            if ($amount > 0) {
                $result[] = [
                    'method' => $methodValue,
                    'amount' => $amount,
                ];
            }
        }

        return $result;
    }

    public function recentAppointments(int $limit = 6): Collection
    {
        return Appointment::query()
            ->with(['patient', 'doctor.user', 'doctor.department', 'slot'])
            ->orderByRaw('CASE WHEN queue_no IS NULL THEN 1 ELSE 0 END, queue_no ASC')
            ->orderByDesc('requested_at')
            ->limit($limit)
            ->get();
    }

    public function upcomingFollowUps(int $limit = 5): Collection
    {
        return FollowUp::query()
            ->with(['consultation.appointment.patient', 'consultation.appointment.doctor.user'])
            ->where('status', FollowUpStatus::PENDING)
            ->orderBy('visit_date')
            ->limit($limit)
            ->get();
    }

    public function activeRoomBookings(int $limit = 5): Collection
    {
        return RoomBooking::query()
            ->with(['patient', 'room.roomType', 'bed'])
            ->whereIn('status', [
                RoomBookingStatus::CHECKED_IN,
                RoomBookingStatus::RESERVED,
            ])
            ->orderBy('starts_at')
            ->limit($limit)
            ->get();
    }

    public function recentBills(int $limit = 5): Collection
    {
        return Bill::query()
            ->with(['patient', 'items', 'payments.refunds'])
            ->orderByDesc('issued_at')
            ->limit($limit)
            ->get();
    }

    public function doctorRecentAppointments(int $doctorId, int $limit = 8): Collection
    {
        return Appointment::query()
            ->with(['patient', 'doctor.user', 'doctor.department', 'slot'])
            ->where('doctor_id', $doctorId)
            ->orderByRaw('CASE WHEN queue_no IS NULL THEN 1 ELSE 0 END, queue_no ASC')
            ->orderByDesc('requested_at')
            ->limit($limit)
            ->get();
    }

    public function patientPortalData(int $patientId): array
    {
        $appointments = Appointment::query()
            ->with(['patient', 'doctor.user', 'doctor.department', 'slot'])
            ->where('patient_id', $patientId)
            ->orderByDesc('requested_at')
            ->limit(25)
            ->get();

        $consultations = Consultation::query()
            ->with([
                'appointment.patient',
                'appointment.doctor.user',
                'appointment.doctor.department',
                'prescriptions.items.medicine',
                'followUps',
            ])
            ->whereHas('appointment', fn ($query) => $query->where('patient_id', $patientId))
            ->orderByDesc('id')
            ->limit(25)
            ->get();

        $prescriptions = Prescription::query()
            ->with([
                'consultation.appointment.patient',
                'consultation.appointment.doctor.user',
                'consultation.appointment.doctor.department',
                'items.medicine',
            ])
            ->whereHas('consultation.appointment', fn ($query) => $query->where('patient_id', $patientId))
            ->orderByDesc('issued_at')
            ->limit(25)
            ->get();

        $patientReports = PatientReport::query()
            ->with(['patient', 'consultation.appointment.doctor.user', 'uploader'])
            ->where('patient_id', $patientId)
            ->orderByDesc('report_date')
            ->orderByDesc('id')
            ->limit(25)
            ->get();

        $bills = Bill::query()
            ->with(['patient', 'items', 'payments.refunds'])
            ->where('patient_id', $patientId)
            ->orderByDesc('issued_at')
            ->limit(25)
            ->get();

        $followUps = FollowUp::query()
            ->with(['consultation.appointment.patient', 'consultation.appointment.doctor.user'])
            ->whereHas('consultation.appointment', fn ($query) => $query->where('patient_id', $patientId))
            ->orderByDesc('visit_date')
            ->limit(25)
            ->get();

        $roomBookings = RoomBooking::query()
            ->with(['patient', 'doctor.user', 'room.roomType', 'bed'])
            ->where('patient_id', $patientId)
            ->orderByDesc('starts_at')
            ->limit(25)
            ->get();

        return [
            'appointments' => $appointments,
            'consultations' => $consultations,
            'prescriptions' => $prescriptions,
            'patientReports' => $patientReports,
            'bills' => $bills,
            'followUps' => $followUps,
            'roomBookings' => $roomBookings,
        ];
    }
}
