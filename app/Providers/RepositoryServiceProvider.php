<?php

namespace App\Providers;

use App\Repositories\Appointment\AppointmentHistoryRepository;
use App\Repositories\Appointment\AppointmentRepository;
use App\Repositories\Assistant\PatientAssistantRepository;
use App\Repositories\AuditLog\AuditLogRepository;
use App\Repositories\Backup\BackupRunRepository;
use App\Repositories\Billing\BillRepository;
use App\Repositories\Billing\PaymentRepository;
use App\Repositories\Billing\RefundRepository;
use App\Repositories\Billing\ServiceRepository;
use App\Repositories\Clinic\ClinicSettingRepository;
use App\Repositories\Clinical\ConsultationRepository;
use App\Repositories\Clinical\FollowUpRepository;
use App\Repositories\Clinical\MedicationScheduleRepository;
use App\Repositories\Clinical\MedicineRepository;
use App\Repositories\Clinical\PatientReportRepository;
use App\Repositories\Clinical\PrescriptionRepository;
use App\Repositories\Contracts\AppointmentHistoryRepositoryInterface;
use App\Repositories\Contracts\AppointmentRepositoryInterface;
use App\Repositories\Contracts\AuditLogRepositoryInterface;
use App\Repositories\Contracts\BackupRunRepositoryInterface;
use App\Repositories\Contracts\BedRepositoryInterface;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\ClinicSettingRepositoryInterface;
use App\Repositories\Contracts\CommandRunRepositoryInterface;
use App\Repositories\Contracts\ComplaintRepositoryInterface;
use App\Repositories\Contracts\ConsultationRepositoryInterface;
use App\Repositories\Contracts\DashboardRepositoryInterface;
use App\Repositories\Contracts\DataProcessingJobRepositoryInterface;
use App\Repositories\Contracts\DepartmentRepositoryInterface;
use App\Repositories\Contracts\DoctorLeaveRepositoryInterface;
use App\Repositories\Contracts\DoctorRepositoryInterface;
use App\Repositories\Contracts\DoctorReviewRepositoryInterface;
use App\Repositories\Contracts\DoctorScheduleRepositoryInterface;
use App\Repositories\Contracts\DoctorSlotRepositoryInterface;
use App\Repositories\Contracts\FeedbackRepositoryInterface;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use App\Repositories\Contracts\MedicationScheduleRepositoryInterface;
use App\Repositories\Contracts\MedicineRepositoryInterface;
use App\Repositories\Contracts\NotificationRepositoryInterface;
use App\Repositories\Contracts\PatientAssistantRepositoryInterface;
use App\Repositories\Contracts\PatientMatchReviewRepositoryInterface;
use App\Repositories\Contracts\PatientReportRepositoryInterface;
use App\Repositories\Contracts\PatientRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Repositories\Contracts\PipelineEventRepositoryInterface;
use App\Repositories\Contracts\PrescriptionRepositoryInterface;
use App\Repositories\Contracts\QrCodeRepositoryInterface;
use App\Repositories\Contracts\RefundRepositoryInterface;
use App\Repositories\Contracts\ReminderPreferenceRepositoryInterface;
use App\Repositories\Contracts\ReminderRepositoryInterface;
use App\Repositories\Contracts\RoleRepositoryInterface;
use App\Repositories\Contracts\RoomBlockRepositoryInterface;
use App\Repositories\Contracts\RoomBookingRepositoryInterface;
use App\Repositories\Contracts\RoomRepositoryInterface;
use App\Repositories\Contracts\RoomTypeRepositoryInterface;
use App\Repositories\Contracts\ServiceRepositoryInterface;
use App\Repositories\Contracts\SmsAttemptRepositoryInterface;
use App\Repositories\Contracts\UploadRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use App\Repositories\Dashboard\DashboardRepository;
use App\Repositories\DataProcessingJob\DataProcessingJobRepository;
use App\Repositories\Developer\CommandRunRepository;
use App\Repositories\Doctor\DepartmentRepository;
use App\Repositories\Doctor\DoctorLeaveRepository;
use App\Repositories\Doctor\DoctorRepository;
use App\Repositories\Doctor\DoctorScheduleRepository;
use App\Repositories\Doctor\DoctorSlotRepository;
use App\Repositories\Feedback\ComplaintRepository;
use App\Repositories\Feedback\DoctorReviewRepository;
use App\Repositories\Feedback\FeedbackRepository;
use App\Repositories\Notification\NotificationRepository;
use App\Repositories\Patient\PatientMatchReviewRepository;
use App\Repositories\Patient\PatientRepository;
use App\Repositories\Patient\ReminderPreferenceRepository;
use App\Repositories\Pipeline\PipelineEventRepository;
use App\Repositories\QrCode\QrCodeRepository;
use App\Repositories\Reminder\ReminderRepository;
use App\Repositories\Reminder\SmsAttemptRepository;
use App\Repositories\Role\RoleRepository;
use App\Repositories\Room\BedRepository;
use App\Repositories\Room\RoomBlockRepository;
use App\Repositories\Room\RoomBookingRepository;
use App\Repositories\Room\RoomRepository;
use App\Repositories\Room\RoomTypeRepository;
use App\Repositories\Upload\UploadRepository;
use App\Repositories\User\UserRepository;
use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * The repository interface to implementation bindings.
     *
     * @var array<class-string, class-string>
     */
    public array $bindings = [
        AppointmentHistoryRepositoryInterface::class => AppointmentHistoryRepository::class,
        AppointmentRepositoryInterface::class => AppointmentRepository::class,
        PatientAssistantRepositoryInterface::class => PatientAssistantRepository::class,
        AuditLogRepositoryInterface::class => AuditLogRepository::class,
        BackupRunRepositoryInterface::class => BackupRunRepository::class,
        BedRepositoryInterface::class => BedRepository::class,
        BillRepositoryInterface::class => BillRepository::class,
        ClinicSettingRepositoryInterface::class => ClinicSettingRepository::class,
        CommandRunRepositoryInterface::class => CommandRunRepository::class,
        ComplaintRepositoryInterface::class => ComplaintRepository::class,
        ConsultationRepositoryInterface::class => ConsultationRepository::class,
        DashboardRepositoryInterface::class => DashboardRepository::class,
        DataProcessingJobRepositoryInterface::class => DataProcessingJobRepository::class,
        DepartmentRepositoryInterface::class => DepartmentRepository::class,
        DoctorLeaveRepositoryInterface::class => DoctorLeaveRepository::class,
        DoctorRepositoryInterface::class => DoctorRepository::class,
        DoctorReviewRepositoryInterface::class => DoctorReviewRepository::class,
        DoctorScheduleRepositoryInterface::class => DoctorScheduleRepository::class,
        DoctorSlotRepositoryInterface::class => DoctorSlotRepository::class,
        FeedbackRepositoryInterface::class => FeedbackRepository::class,
        FollowUpRepositoryInterface::class => FollowUpRepository::class,
        MedicationScheduleRepositoryInterface::class => MedicationScheduleRepository::class,
        MedicineRepositoryInterface::class => MedicineRepository::class,
        NotificationRepositoryInterface::class => NotificationRepository::class,
        PatientMatchReviewRepositoryInterface::class => PatientMatchReviewRepository::class,
        PatientReportRepositoryInterface::class => PatientReportRepository::class,
        PatientRepositoryInterface::class => PatientRepository::class,
        PaymentRepositoryInterface::class => PaymentRepository::class,
        PipelineEventRepositoryInterface::class => PipelineEventRepository::class,
        PrescriptionRepositoryInterface::class => PrescriptionRepository::class,
        QrCodeRepositoryInterface::class => QrCodeRepository::class,
        RefundRepositoryInterface::class => RefundRepository::class,
        ReminderPreferenceRepositoryInterface::class => ReminderPreferenceRepository::class,
        ReminderRepositoryInterface::class => ReminderRepository::class,
        RoleRepositoryInterface::class => RoleRepository::class,
        RoomBlockRepositoryInterface::class => RoomBlockRepository::class,
        RoomBookingRepositoryInterface::class => RoomBookingRepository::class,
        RoomRepositoryInterface::class => RoomRepository::class,
        RoomTypeRepositoryInterface::class => RoomTypeRepository::class,
        ServiceRepositoryInterface::class => ServiceRepository::class,
        SmsAttemptRepositoryInterface::class => SmsAttemptRepository::class,
        UploadRepositoryInterface::class => UploadRepository::class,
        UserRepositoryInterface::class => UserRepository::class,
    ];

    /**
     * Register the repository bindings.
     */
    public function register(): void
    {
        foreach ($this->bindings as $interface => $implementation) {
            $this->app->bind($interface, $implementation);
        }
    }
}
