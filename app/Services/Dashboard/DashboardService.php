<?php

namespace App\Services\Dashboard;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentMethod;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Billing\BillResource;
use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Clinical\FollowUpResource;
use App\Http\Resources\Clinical\PatientReportResource;
use App\Http\Resources\Clinical\PrescriptionResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\Room\RoomBookingResource;
use App\Models\User;
use App\Repositories\Contracts\DashboardRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use Carbon\CarbonImmutable;

class DashboardService
{
    public function __construct(
        private readonly DashboardRepositoryInterface $dashboard,
        private readonly UserRepositoryInterface $users,
    ) {}

    /**
     * Build the permission-aware clinic dashboard payload.
     *
     * @return array<string, mixed>
     */
    public function overview(User $user): array
    {
        $canPatients = $user->can('patient.view.all');
        $canAppointments = $user->can('appointment.view.all');
        $canDoctors = $user->can('doctor.view') || $user->can('department.view');
        $canRooms = $user->can('room.view') || $user->can('room-booking.view.all');
        $canBilling = $user->can('bill.view.all') || $user->can('payment.view.all');
        $canClinical = $user->can('consultation.view.all') || $user->can('follow-up.view.all');
        $canUsers = $user->can('user.view.all');

        $stats = [];

        if ($canPatients) {
            $newCount = $this->dashboard->countPatientsCreatedSince(CarbonImmutable::now()->subDays(30));
            $stats[] = [
                'key' => 'patients',
                'label' => __('Patients'),
                'value' => (string) $this->dashboard->countPatients(),
                'format' => 'number',
                'description' => __(':count new in 30 days', ['count' => $newCount]),
            ];
        }

        if ($canAppointments) {
            $todayCount = $this->dashboard->countAppointmentsOnDate(CarbonImmutable::today());
            $stats[] = [
                'key' => 'appointments',
                'label' => __('Active queue'),
                'value' => (string) $this->dashboard->countActiveAppointments(),
                'format' => 'number',
                'description' => __(':count scheduled today', ['count' => $todayCount]),
            ];
        }

        if ($canDoctors) {
            $deptCount = $this->dashboard->countDepartments();
            $stats[] = [
                'key' => 'doctors',
                'label' => __('Active doctors'),
                'value' => (string) $this->dashboard->countActiveDoctors(),
                'format' => 'number',
                'description' => __('Across :count departments', ['count' => $deptCount]),
            ];
        }

        $roomSummary = null;
        if ($canRooms) {
            $roomSummary = $this->dashboard->roomOccupancySummary();
            $stats[] = [
                'key' => 'rooms',
                'label' => __('Occupied rooms'),
                'value' => $roomSummary['occupied_rooms'].' / '.$roomSummary['total_rooms'],
                'format' => 'text',
                'description' => __(':count active admissions', ['count' => $roomSummary['active_bookings']]),
            ];
        }

        $billingSummary = null;
        if ($canBilling) {
            $billing = $this->dashboard->billingSummary();
            $netCollected = max(0.0, $billing['total_collected'] - $billing['total_refunded']);
            $billingSummary = [
                'total_billed' => $billing['total_billed'],
                'total_collected' => $billing['total_collected'],
                'total_refunded' => $billing['total_refunded'],
                'net_collected' => $netCollected,
                'outstanding' => max(0.0, $billing['total_billed'] - $netCollected),
                'open_bills_count' => $billing['open_bills_count'],
            ];

            $stats[] = [
                'key' => 'revenue',
                'label' => __('Net collections'),
                'value' => number_format($netCollected, 2, '.', ''),
                'format' => 'currency',
                'description' => __(':count open bills', ['count' => $billing['open_bills_count']]),
            ];
        }

        if ($canClinical) {
            $stats[] = [
                'key' => 'follow_ups',
                'label' => __('Pending follow-ups'),
                'value' => (string) $this->dashboard->countPendingFollowUps(),
                'format' => 'number',
                'description' => __('Scheduled post-visit checks'),
            ];
        }

        if ($stats === [] && $canUsers) {
            $stats[] = [
                'key' => 'users',
                'label' => __('Users'),
                'value' => (string) $this->users->countAll(),
                'format' => 'number',
                'description' => __('Accounts in the application'),
            ];
        }

        $dailyActivity = ($canAppointments || $canClinical)
            ? $this->dashboard->dailyVisitActivity(
                CarbonImmutable::today()->subDays(6),
                CarbonImmutable::today(),
            )
            : [];

        $appointmentStatuses = $canAppointments
            ? array_map(
                static fn (array $row): array => [
                    'status' => $row['status'],
                    'label' => AppointmentStatus::from($row['status'])->label(),
                    'count' => $row['count'],
                ],
                $this->dashboard->appointmentStatusBreakdown(),
            )
            : [];

        $paymentMethods = $canBilling
            ? array_map(
                static fn (array $row): array => [
                    'method' => $row['method'],
                    'label' => PaymentMethod::from($row['method'])->label(),
                    'amount' => $row['amount'],
                ],
                $this->dashboard->paymentMethodBreakdown(),
            )
            : [];

        $patient = $user->patient;
        $patientPortal = null;

        if ($patient !== null && ! $canPatients) {
            $portal = $this->dashboard->patientPortalData($patient->id);

            $patientPortal = [
                'patient' => PatientResource::make($patient)->resolve(),
                'appointments' => AppointmentResource::collection($portal['appointments'])->resolve(),
                'consultations' => ConsultationResource::collection($portal['consultations'])->resolve(),
                'prescriptions' => PrescriptionResource::collection($portal['prescriptions'])->resolve(),
                'patientReports' => PatientReportResource::collection($portal['patientReports'])->resolve(),
                'bills' => BillResource::collection($portal['bills'])->resolve(),
                'followUps' => FollowUpResource::collection($portal['followUps'])->resolve(),
                'roomBookings' => RoomBookingResource::collection($portal['roomBookings'])->resolve(),
            ];
        }

        $doctor = $user->doctor;
        $recentAppointments = [];
        if ($canAppointments) {
            $recentAppointments = AppointmentResource::collection($this->dashboard->recentAppointments(6))->resolve();
        } elseif ($doctor !== null && $user->can('appointment.view')) {
            $recentAppointments = AppointmentResource::collection($this->dashboard->doctorRecentAppointments($doctor->id, 8))->resolve();
        }

        return [
            'stats' => $stats,
            'charts' => [
                'dailyActivity' => $dailyActivity,
                'appointmentStatuses' => $appointmentStatuses,
                'paymentMethods' => $paymentMethods,
            ],
            'roomSummary' => $roomSummary,
            'billingSummary' => $billingSummary,
            'recentAppointments' => $recentAppointments,
            'upcomingFollowUps' => $canClinical
                ? FollowUpResource::collection($this->dashboard->upcomingFollowUps(5))->resolve()
                : [],
            'activeBookings' => $canRooms
                ? RoomBookingResource::collection($this->dashboard->activeRoomBookings(5))->resolve()
                : [],
            'recentBills' => $canBilling
                ? BillResource::collection($this->dashboard->recentBills(5))->resolve()
                : [],
            'patientPortal' => $patientPortal,
        ];
    }
}
