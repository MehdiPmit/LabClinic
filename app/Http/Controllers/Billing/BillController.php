<?php

namespace App\Http\Controllers\Billing;

use App\DTOs\Billing\BillDTO;
use App\DTOs\Billing\BillFilterDTO;
use App\DTOs\Billing\PosBillDTO;
use App\Enums\BillStatus;
use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\CancelBillRequest;
use App\Http\Requests\Billing\StoreBillRequest;
use App\Http\Requests\Billing\StorePosBillRequest;
use App\Http\Requests\Billing\UpdateBillRequest;
use App\Http\Requests\Billing\UpdateSaleItemRequest;
use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Billing\BillItemResource;
use App\Http\Resources\Billing\BillResource;
use App\Http\Resources\Billing\ServiceResource;
use App\Http\Resources\Clinical\MedicineResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\Room\RoomBookingResource;
use App\Models\Bill;
use App\Models\BillItem;
use App\Services\Appointment\AppointmentService;
use App\Services\Billing\BillService;
use App\Services\Billing\ServiceCatalogService;
use App\Services\Clinical\MedicineService;
use App\Services\Patient\PatientService;
use App\Services\Room\RoomBookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BillController extends Controller
{
    public function __construct(
        private readonly BillService $bills,
        private readonly PatientService $patients,
        private readonly ServiceCatalogService $services,
        private readonly MedicineService $medicines,
        private readonly AppointmentService $appointments,
        private readonly RoomBookingService $roomBookings,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Bill::class);

        $user = $request->user();
        $filters = BillFilterDTO::fromRequest($request);
        $recentBills = $this->bills->recentBills();
        $summary = $this->bills->deskSummary();
        $patients = $this->patients->listAll();
        $appointments = $this->appointments->listForSelect();
        $roomBookings = $this->roomBookings->listForSelect();

        if ($user !== null && ! $user->can('bill.view.all')) {
            $patient = $user->patient;
            $patientId = $patient->id ?? -1;
            $filters = $filters->withPatientId($patientId);
            $recentBills = $recentBills->filter(fn ($bill): bool => $bill->patient_id === $patientId)->values();
            $summary = null;
            $patients = $patient !== null ? collect([$patient]) : collect();
            $appointments = $appointments->filter(fn ($appt): bool => $appt->patient_id === $patientId)->values();
            $roomBookings = $roomBookings->filter(fn ($booking): bool => $booking->patient_id === $patientId)->values();
        }

        return Inertia::render('billing/bills', [
            'bills' => BillResource::collection(
                $this->bills->paginate($filters),
            ),
            'recentBills' => BillResource::collection($recentBills)->resolve(),
            'summary' => $summary,
            'suggestedPatientNo' => $this->bills->nextPatientNumber(),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'issued_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'paymentMethods' => $this->paymentMethodOptions(),
            'patients' => PatientResource::collection($patients)->resolve(),
            'services' => ServiceResource::collection($this->services->listAll())->resolve(),
            'medicines' => MedicineResource::collection($this->medicines->listAll())->resolve(),
            'appointments' => AppointmentResource::collection($appointments)->resolve(),
            'roomBookings' => RoomBookingResource::collection($roomBookings)->resolve(),
        ]);
    }

    public function sales(Request $request): Response
    {
        Gate::authorize('viewAny', Bill::class);

        $type = $request->string('type')->toString() ?: 'all';
        $search = $request->filled('search') ? $request->string('search')->toString() : null;
        $perPage = max(1, min(100, $request->integer('per_page', 15)));

        return Inertia::render('billing/sales', [
            'sales' => BillItemResource::collection(
                $this->bills->paginateSales($type, $search, $perPage),
            ),
            'filters' => [
                'search' => $search,
                'type' => $type,
                'per_page' => $perPage,
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'paymentMethods' => $this->paymentMethodOptions(),
            'patients' => PatientResource::collection($this->patients->listAll())->resolve(),
            'services' => ServiceResource::collection($this->services->listAll())->resolve(),
            'medicines' => MedicineResource::collection($this->medicines->listAll())->resolve(),
        ]);
    }

    public function updateSaleItem(UpdateSaleItemRequest $request, BillItem $billItem): RedirectResponse
    {
        Gate::authorize('update', $billItem->bill);

        $this->bills->updateSaleItem($billItem, $request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Sale item updated.'),
        ]);

        return to_route('sales.index');
    }

    public function destroySaleItem(BillItem $billItem): RedirectResponse
    {
        Gate::authorize('delete', $billItem->bill);

        $this->bills->deleteSaleItem($billItem);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Sale item deleted.'),
        ]);

        return to_route('sales.index');
    }

    public function posStore(StorePosBillRequest $request): RedirectResponse
    {
        Gate::authorize('create', Bill::class);

        $bill = $this->bills->posStore(PosBillDTO::fromRequest($request));

        Inertia::flash('last_created_bill', BillResource::make($bill)->resolve($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Invoice created successfully.'),
        ]);

        return to_route('bills.index');
    }

    public function store(StoreBillRequest $request): RedirectResponse
    {
        Gate::authorize('create', Bill::class);

        $bill = $this->bills->create(BillDTO::fromRequest($request));

        Inertia::flash('last_created_bill', BillResource::make($bill)->resolve($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bill created.'),
        ]);

        return to_route('bills.index');
    }

    public function update(UpdateBillRequest $request, Bill $bill): RedirectResponse
    {
        Gate::authorize('update', $bill);

        $this->bills->update($bill, BillDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bill updated.'),
        ]);

        return to_route('bills.index');
    }

    public function cancel(CancelBillRequest $request, Bill $bill): RedirectResponse
    {
        Gate::authorize('update', $bill);

        $this->bills->cancel($bill, $request->string('cancel_reason')->toString());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bill cancelled.'),
        ]);

        return to_route('bills.index');
    }

    public function destroy(Bill $bill): RedirectResponse
    {
        Gate::authorize('delete', $bill);

        $this->bills->delete($bill);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bill deleted.'),
        ]);

        return to_route('bills.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (BillStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            BillStatus::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function paymentMethodOptions(): array
    {
        return array_map(
            fn (PaymentMethod $method): array => [
                'value' => $method->value,
                'label' => $method->label(),
            ],
            PaymentMethod::cases(),
        );
    }
}
