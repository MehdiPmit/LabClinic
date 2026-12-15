<?php

namespace App\Services\Clinical;

use App\Models\Prescription;
use App\Repositories\Contracts\ClinicSettingRepositoryInterface;
use App\Services\Clinic\ClinicSettingService;
use App\Services\QrCode\QrCodeService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;

class PrescriptionPdfService
{
    public function __construct(
        protected ClinicSettingRepositoryInterface $clinicSettings,
        protected ClinicSettingService $clinicSettingService,
        protected QrCodeService $qrCodes,
    ) {}

    public function stream(Prescription $prescription, bool $download = false): Response
    {
        $prescription->load([
            'consultation.appointment.patient',
            'consultation.appointment.doctor.user',
            'consultation.appointment.doctor.department',
            'consultation.followUps',
            'items.medicine',
            'items.medicationSchedules.times',
        ]);

        $clinic = $this->clinicSettings->current() ?? $this->clinicSettingService->current();
        $issuedQr = $this->qrCodes->issueForPrescription($prescription);

        $pdf = Pdf::loadView('pdf.prescription', [
            'prescription' => $prescription,
            'consultation' => $prescription->consultation,
            'appointment' => $prescription->consultation->appointment,
            'patient' => $prescription->consultation->appointment->patient,
            'doctor' => $prescription->consultation->appointment->doctor,
            'followUp' => $prescription->consultation->followUps->sortByDesc('visit_date')->first(),
            'clinic' => $clinic,
            'qrDataUri' => $issuedQr['pngDataUri'],
            'verificationUrl' => $issuedQr['verificationUrl'],
            'qrExpiresAt' => $issuedQr['qrCode']->expires_at,
        ])->setPaper('a4', 'portrait');

        $filename = $prescription->prescription_no.'.pdf';

        return $download ? $pdf->download($filename) : $pdf->stream($filename);
    }
}
