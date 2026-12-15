<?php

namespace App\Repositories\Contracts;

use App\Models\Appointment;
use App\Models\Bill;
use App\Models\Consultation;
use App\Models\FollowUp;
use App\Models\PatientReport;
use App\Models\Prescription;
use App\Models\RoomBooking;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Collection;

interface DashboardRepositoryInterface
{
    public function countPatients(): int;

    public function countPatientsCreatedSince(CarbonInterface $since): int;

    public function countActiveAppointments(): int;

    public function countAppointmentsOnDate(CarbonInterface $date): int;

    public function countActiveDoctors(): int;

    public function countDepartments(): int;

    public function countPendingFollowUps(): int;

    /**
     * @return array{occupied_rooms: int, total_rooms: int, occupied_beds: int, total_beds: int, active_bookings: int}
     */
    public function roomOccupancySummary(): array;

    /**
     * @return array{total_billed: float, total_collected: float, total_refunded: float, open_bills_count: int}
     */
    public function billingSummary(): array;

    /**
     * @return array<int, array{date: string, appointments: int, consultations: int}>
     */
    public function dailyVisitActivity(CarbonInterface $from, CarbonInterface $to): array;

    /**
     * @return array<int, array{status: string, count: int}>
     */
    public function appointmentStatusBreakdown(): array;

    /**
     * @return array<int, array{method: string, amount: float}>
     */
    public function paymentMethodBreakdown(): array;

    /**
     * @return Collection<int, Appointment>
     */
    public function recentAppointments(int $limit = 6): Collection;

    /**
     * @return Collection<int, FollowUp>
     */
    public function upcomingFollowUps(int $limit = 5): Collection;

    /**
     * @return Collection<int, RoomBooking>
     */
    public function activeRoomBookings(int $limit = 5): Collection;

    /**
     * @return Collection<int, Bill>
     */
    public function recentBills(int $limit = 5): Collection;

    /**
     * @return Collection<int, Appointment>
     */
    public function doctorRecentAppointments(int $doctorId, int $limit = 8): Collection;

    /**
     * @return array{
     *     appointments: Collection<int, Appointment>,
     *     consultations: Collection<int, Consultation>,
     *     prescriptions: Collection<int, Prescription>,
     *     patientReports: Collection<int, PatientReport>,
     *     bills: Collection<int, Bill>,
     *     followUps: Collection<int, FollowUp>,
     *     roomBookings: Collection<int, RoomBooking>,
     * }
     */
    public function patientPortalData(int $patientId): array;
}
