<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Clinical\PrescriptionDTO;
use App\DTOs\Clinical\PrescriptionFilterDTO;
use App\Enums\PrescriptionStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinical\StorePrescriptionRequest;
use App\Http\Requests\Clinical\UpdatePrescriptionRequest;
use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Clinical\MedicineResource;
use App\Http\Resources\Clinical\PrescriptionResource;
use App\Models\Prescription;
use App\Services\Clinical\ConsultationService;
use App\Services\Clinical\MedicineService;
use App\Services\Clinical\PrescriptionPdfService;
use App\Services\Clinical\PrescriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    public function __construct(
        private readonly PrescriptionService $prescriptions,
        private readonly ConsultationService $consultations,
        private readonly MedicineService $medicines,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Prescription::class);

        $user = $request->user();
        $filters = PrescriptionFilterDTO::fromRequest($request);
        $consultations = $this->consultations->listForSelect();

        if ($user !== null && ! $user->can('prescription.view.all')) {
            $patientId = $user->patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $consultations = $consultations->filter(
                fn ($consultation): bool => $consultation->appointment->patient_id === $patientId,
            )->values();
        }

        return Inertia::render('clinical/prescriptions', [
            'prescriptions' => PrescriptionResource::collection(
                $this->prescriptions->paginate($filters),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'consultation_id' => $request->input('consultation_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'issued_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'consultations' => ConsultationResource::collection($consultations)->resolve(),
            'medicines' => MedicineResource::collection($this->medicines->listAll())->resolve(),
        ]);
    }

    public function store(StorePrescriptionRequest $request): RedirectResponse
    {
        Gate::authorize('create', Prescription::class);

        $this->prescriptions->create(PrescriptionDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Prescription created.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    public function update(UpdatePrescriptionRequest $request, Prescription $prescription): RedirectResponse
    {
        Gate::authorize('update', $prescription);

        $this->prescriptions->update($prescription, PrescriptionDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Prescription updated.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    public function destroy(Request $request, Prescription $prescription): RedirectResponse
    {
        Gate::authorize('delete', $prescription);

        $this->prescriptions->delete($prescription);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Prescription deleted.'),
        ]);

        return $this->redirectAfterMutation($request);
    }

    public function pdf(Request $request, Prescription $prescription, PrescriptionPdfService $pdf): HttpResponse
    {
        Gate::authorize('view', $prescription);

        return $pdf->stream($prescription, $request->boolean('download'));
    }

    private function redirectAfterMutation(Request $request): RedirectResponse
    {
        if ($request->string('redirect_to')->toString() === 'consultations') {
            $doctorId = $request->filled('doctor_id') ? $request->integer('doctor_id') : null;

            return to_route('consultations.index', array_filter([
                'doctor_id' => $doctorId,
            ]));
        }

        return to_route('prescriptions.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (PrescriptionStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            PrescriptionStatus::cases(),
        );
    }
}
