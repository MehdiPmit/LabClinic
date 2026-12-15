<?php

namespace App\Http\Controllers\QrCode;

use App\DTOs\QrCode\QrCodeDTO;
use App\DTOs\QrCode\QrCodeFilterDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\QrCode\StoreQrCodeRequest;
use App\Http\Resources\Clinic\ClinicSettingResource;
use App\Http\Resources\Clinical\PrescriptionResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\QrCode\QrCodeResource;
use App\Models\QrCode;
use App\Services\Clinic\ClinicSettingService;
use App\Services\Clinical\PrescriptionService;
use App\Services\Patient\PatientService;
use App\Services\QrCode\QrCodeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class QrCodeController extends Controller
{
    public function __construct(
        private readonly QrCodeService $qrCodes,
        private readonly PatientService $patients,
        private readonly PrescriptionService $prescriptions,
        private readonly ClinicSettingService $clinicSettings,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', QrCode::class);

        return Inertia::render('qr-codes/index', [
            'qrCodes' => QrCodeResource::collection(
                $this->qrCodes->paginate(QrCodeFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'state' => $request->input('state'),
                'order_by' => $request->input('order_by', 'created_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'patients' => PatientResource::collection($this->patients->listAll())->resolve(),
            'prescriptions' => PrescriptionResource::collection($this->prescriptions->listForSelect())->resolve(),
        ]);
    }

    public function store(StoreQrCodeRequest $request): RedirectResponse
    {
        Gate::authorize('create', QrCode::class);

        $issued = $this->qrCodes->issue(QrCodeDTO::fromRequest($request));
        $qrCode = $issued['qrCode'];

        Inertia::flash('issued_qr', [
            'id' => $qrCode->id,
            'token' => $issued['token'],
            'verification_url' => $issued['verificationUrl'],
            'svg_data_uri' => $issued['svgDataUri'],
            'patient_name' => $qrCode->patient?->name,
            'prescription_no' => $qrCode->prescription?->prescription_no,
            'expires_at' => $qrCode->expires_at?->toIso8601String(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('QR code issued.'),
        ]);

        return to_route('qr-codes.index');
    }

    public function revoke(QrCode $qrCode): RedirectResponse
    {
        Gate::authorize('revoke', $qrCode);

        $this->qrCodes->revoke($qrCode);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('QR code revoked.'),
        ]);

        return to_route('qr-codes.index');
    }

    public function destroy(QrCode $qrCode): RedirectResponse
    {
        Gate::authorize('delete', $qrCode);

        $this->qrCodes->delete($qrCode);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('QR code deleted.'),
        ]);

        return to_route('qr-codes.index');
    }

    public function verify(string $token): Response
    {
        $verification = $this->qrCodes->verifyToken($token);

        return Inertia::render('qr-codes/verify', [
            'status' => $verification['status'],
            'qrCode' => $verification['qrCode'] !== null
                ? QrCodeResource::make($verification['qrCode'])->resolve()
                : null,
            'clinic' => ClinicSettingResource::make($this->clinicSettings->current())->resolve(),
        ]);
    }
}
