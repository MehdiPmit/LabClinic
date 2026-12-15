<?php

use App\Http\Controllers\Appointment\AppointmentController;
use App\Http\Controllers\Billing\BillController;
use App\Http\Controllers\Billing\PaymentController;
use App\Http\Controllers\Billing\RefundController;
use App\Http\Controllers\Billing\ServiceController;
use App\Http\Controllers\Clinical\ConsultationController;
use App\Http\Controllers\Clinical\FollowUpController;
use App\Http\Controllers\Clinical\MedicationScheduleController;
use App\Http\Controllers\Clinical\MedicineController;
use App\Http\Controllers\Clinical\PatientReportController;
use App\Http\Controllers\Clinical\PrescriptionController;
use App\Http\Controllers\Doctor\DepartmentController;
use App\Http\Controllers\Doctor\DoctorController;
use App\Http\Controllers\Doctor\DoctorLeaveController;
use App\Http\Controllers\Doctor\DoctorScheduleController;
use App\Http\Controllers\Doctor\DoctorSlotController;
use App\Http\Controllers\Feedback\ComplaintController;
use App\Http\Controllers\Feedback\DoctorReviewController;
use App\Http\Controllers\Feedback\FeedbackController;
use App\Http\Controllers\Patient\ReminderPreferenceController;
use App\Http\Controllers\QrCode\QrCodeController;
use App\Http\Controllers\Reminder\ReminderController;
use App\Http\Controllers\Room\BedController;
use App\Http\Controllers\Room\RoomBlockController;
use App\Http\Controllers\Room\RoomBookingController;
use App\Http\Controllers\Room\RoomController;
use App\Http\Controllers\Room\RoomTypeController;
use Illuminate\Support\Facades\Route;

Route::get('verify/qr/{token}', [QrCodeController::class, 'verify'])->name('qr-codes.verify');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('departments')->name('departments.')->group(function () {
        Route::get('/', [DepartmentController::class, 'index'])->name('index');
        Route::post('/', [DepartmentController::class, 'store'])->name('store');
        Route::patch('{department}', [DepartmentController::class, 'update'])->name('update');
        Route::delete('{department}', [DepartmentController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('doctors')->name('doctors.')->group(function () {
        Route::get('/', [DoctorController::class, 'index'])->name('index');
        Route::post('/', [DoctorController::class, 'store'])->name('store');
        Route::patch('{doctor}', [DoctorController::class, 'update'])->name('update');
        Route::delete('{doctor}', [DoctorController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('doctor-schedules')->name('doctor-schedules.')->group(function () {
        Route::post('/', [DoctorScheduleController::class, 'store'])->name('store');
        Route::patch('{doctorSchedule}', [DoctorScheduleController::class, 'update'])->name('update');
        Route::delete('{doctorSchedule}', [DoctorScheduleController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('doctor-leaves')->name('doctor-leaves.')->group(function () {
        Route::post('/', [DoctorLeaveController::class, 'store'])->name('store');
        Route::patch('{doctorLeave}', [DoctorLeaveController::class, 'update'])->name('update');
        Route::delete('{doctorLeave}', [DoctorLeaveController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('doctor-slots')->name('doctor-slots.')->group(function () {
        Route::get('/', [DoctorSlotController::class, 'index'])->name('index');
        Route::post('/', [DoctorSlotController::class, 'store'])->name('store');
        Route::post('generate', [DoctorSlotController::class, 'generate'])->name('generate');
        Route::patch('{doctorSlot}', [DoctorSlotController::class, 'update'])->name('update');
        Route::delete('{doctorSlot}', [DoctorSlotController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('appointments')->name('appointments.')->group(function () {
        Route::get('/', [AppointmentController::class, 'index'])->name('index');
        Route::post('/', [AppointmentController::class, 'store'])->name('store');
        Route::post('desk', [AppointmentController::class, 'deskStore'])->name('desk');
        Route::patch('{appointment}', [AppointmentController::class, 'update'])->name('update');
        Route::post('{appointment}/transition', [AppointmentController::class, 'transition'])->name('transition');
        Route::post('{appointment}/triage', [AppointmentController::class, 'triage'])->name('triage');
        Route::delete('{appointment}', [AppointmentController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('consultations')->name('consultations.')->group(function () {
        Route::get('/', [ConsultationController::class, 'index'])->name('index');
        Route::post('/', [ConsultationController::class, 'store'])->name('store');
        Route::post('appointments/{appointment}/transition', [ConsultationController::class, 'transitionAppointment'])
            ->name('appointments.transition');
        Route::patch('{consultation}', [ConsultationController::class, 'update'])->name('update');
        Route::delete('{consultation}', [ConsultationController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('medicines')->name('medicines.')->group(function () {
        Route::get('/', [MedicineController::class, 'index'])->name('index');
        Route::post('/', [MedicineController::class, 'store'])->name('store');
        Route::patch('{medicine}', [MedicineController::class, 'update'])->name('update');
        Route::delete('{medicine}', [MedicineController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('prescriptions')->name('prescriptions.')->group(function () {
        Route::get('/', [PrescriptionController::class, 'index'])->name('index');
        Route::post('/', [PrescriptionController::class, 'store'])->name('store');
        Route::get('{prescription}/pdf', [PrescriptionController::class, 'pdf'])->name('pdf');
        Route::patch('{prescription}', [PrescriptionController::class, 'update'])->name('update');
        Route::delete('{prescription}', [PrescriptionController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('medication-schedules')->name('medication-schedules.')->group(function () {
        Route::get('/', [MedicationScheduleController::class, 'index'])->name('index');
        Route::post('/', [MedicationScheduleController::class, 'store'])->name('store');
        Route::patch('{medicationSchedule}', [MedicationScheduleController::class, 'update'])->name('update');
        Route::delete('{medicationSchedule}', [MedicationScheduleController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('patient-reports')->name('patient-reports.')->group(function () {
        Route::get('/', [PatientReportController::class, 'index'])->name('index');
        Route::post('/', [PatientReportController::class, 'store'])->name('store');
        Route::get('{patientReport}/download', [PatientReportController::class, 'download'])->name('download');
        Route::patch('{patientReport}', [PatientReportController::class, 'update'])->name('update');
        Route::delete('{patientReport}', [PatientReportController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('follow-ups')->name('follow-ups.')->group(function () {
        Route::get('/', [FollowUpController::class, 'index'])->name('index');
        Route::post('/', [FollowUpController::class, 'store'])->name('store');
        Route::patch('{followUp}', [FollowUpController::class, 'update'])->name('update');
        Route::delete('{followUp}', [FollowUpController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('room-types')->name('room-types.')->group(function () {
        Route::post('/', [RoomTypeController::class, 'store'])->name('store');
        Route::patch('{roomType}', [RoomTypeController::class, 'update'])->name('update');
        Route::delete('{roomType}', [RoomTypeController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('rooms')->name('rooms.')->group(function () {
        Route::get('/', [RoomController::class, 'index'])->name('index');
        Route::post('/', [RoomController::class, 'store'])->name('store');
        Route::patch('{room}', [RoomController::class, 'update'])->name('update');
        Route::delete('{room}', [RoomController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('beds')->name('beds.')->group(function () {
        Route::post('/', [BedController::class, 'store'])->name('store');
        Route::patch('{bed}', [BedController::class, 'update'])->name('update');
        Route::delete('{bed}', [BedController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('room-blocks')->name('room-blocks.')->group(function () {
        Route::post('/', [RoomBlockController::class, 'store'])->name('store');
        Route::patch('{roomBlock}', [RoomBlockController::class, 'update'])->name('update');
        Route::delete('{roomBlock}', [RoomBlockController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('room-bookings')->name('room-bookings.')->group(function () {
        Route::get('/', [RoomBookingController::class, 'index'])->name('index');
        Route::post('/', [RoomBookingController::class, 'store'])->name('store');
        Route::get('{roomBooking}', [RoomBookingController::class, 'show'])->name('show');
        Route::patch('{roomBooking}', [RoomBookingController::class, 'update'])->name('update');
        Route::post('{roomBooking}/medications', [RoomBookingController::class, 'storeMedication'])->name('medications.store');
        Route::delete('{roomBooking}/medications/{medication}', [RoomBookingController::class, 'destroyMedication'])->name('medications.destroy');
        Route::post('{roomBooking}/services', [RoomBookingController::class, 'storeService'])->name('services.store');
        Route::delete('{roomBooking}/services/{serviceItem}', [RoomBookingController::class, 'destroyService'])->name('services.destroy');
        Route::post('{roomBooking}/discharge', [RoomBookingController::class, 'discharge'])->name('discharge');
        Route::delete('{roomBooking}', [RoomBookingController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('services')->name('services.')->group(function () {
        Route::get('/', [ServiceController::class, 'index'])->name('index');
        Route::post('/', [ServiceController::class, 'store'])->name('store');
        Route::patch('{service}', [ServiceController::class, 'update'])->name('update');
        Route::delete('{service}', [ServiceController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('sales')->name('sales.')->group(function () {
        Route::get('/', [BillController::class, 'sales'])->name('index');
        Route::patch('{billItem}', [BillController::class, 'updateSaleItem'])->name('update');
        Route::delete('{billItem}', [BillController::class, 'destroySaleItem'])->name('destroy');
    });

    Route::prefix('bills')->name('bills.')->group(function () {
        Route::get('/', [BillController::class, 'index'])->name('index');
        Route::post('/', [BillController::class, 'store'])->name('store');
        Route::post('pos', [BillController::class, 'posStore'])->name('pos');
        Route::patch('{bill}', [BillController::class, 'update'])->name('update');
        Route::post('{bill}/cancel', [BillController::class, 'cancel'])->name('cancel');
        Route::delete('{bill}', [BillController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('payments')->name('payments.')->group(function () {
        Route::get('/', [PaymentController::class, 'index'])->name('index');
        Route::post('/', [PaymentController::class, 'store'])->name('store');
        Route::delete('{payment}', [PaymentController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('refunds')->name('refunds.')->group(function () {
        Route::post('/', [RefundController::class, 'store'])->name('store');
        Route::delete('{refund}', [RefundController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('reminder-preferences')->name('reminder-preferences.')->group(function () {
        Route::get('/', [ReminderPreferenceController::class, 'index'])->name('index');
        Route::post('/', [ReminderPreferenceController::class, 'upsert'])->name('upsert');
    });

    Route::prefix('reminders')->name('reminders.')->group(function () {
        Route::get('/', [ReminderController::class, 'index'])->name('index');
        Route::post('/', [ReminderController::class, 'store'])->name('store');
        Route::post('generate', [ReminderController::class, 'generate'])->name('generate');
        Route::post('dispatch-due', [ReminderController::class, 'dispatchDue'])->name('dispatch-due');
        Route::post('{reminder}/dispatch', [ReminderController::class, 'dispatchOne'])->name('dispatch');
        Route::patch('{reminder}', [ReminderController::class, 'update'])->name('update');
        Route::delete('{reminder}', [ReminderController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('qr-codes')->name('qr-codes.')->group(function () {
        Route::get('/', [QrCodeController::class, 'index'])->name('index');
        Route::post('/', [QrCodeController::class, 'store'])->name('store');
        Route::post('{qrCode}/revoke', [QrCodeController::class, 'revoke'])->name('revoke');
        Route::delete('{qrCode}', [QrCodeController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('feedback')->name('feedback.')->group(function () {
        Route::get('/', [FeedbackController::class, 'index'])->name('index');
        Route::post('/', [FeedbackController::class, 'store'])->name('store');
        Route::post('{feedback}/review', [FeedbackController::class, 'markReviewed'])->name('review');
        Route::patch('{feedback}', [FeedbackController::class, 'update'])->name('update');
        Route::delete('{feedback}', [FeedbackController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('doctor-reviews')->name('doctor-reviews.')->group(function () {
        Route::get('/', [DoctorReviewController::class, 'index'])->name('index');
        Route::post('/', [DoctorReviewController::class, 'store'])->name('store');
        Route::patch('{doctorReview}', [DoctorReviewController::class, 'update'])->name('update');
        Route::delete('{doctorReview}', [DoctorReviewController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('complaints')->name('complaints.')->group(function () {
        Route::get('/', [ComplaintController::class, 'index'])->name('index');
        Route::post('/', [ComplaintController::class, 'store'])->name('store');
        Route::patch('{complaint}', [ComplaintController::class, 'update'])->name('update');
        Route::delete('{complaint}', [ComplaintController::class, 'destroy'])->name('destroy');
    });
});
