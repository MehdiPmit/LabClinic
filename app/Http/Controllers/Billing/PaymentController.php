<?php

namespace App\Http\Controllers\Billing;

use App\DTOs\Billing\PaymentDTO;
use App\DTOs\Billing\PaymentFilterDTO;
use App\DTOs\Billing\RefundFilterDTO;
use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\StorePaymentRequest;
use App\Http\Resources\Billing\BillResource;
use App\Http\Resources\Billing\PaymentResource;
use App\Http\Resources\Billing\RefundResource;
use App\Models\Payment;
use App\Services\Billing\BillService;
use App\Services\Billing\PaymentService;
use App\Services\Billing\RefundService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentService $payments,
        private readonly RefundService $refunds,
        private readonly BillService $bills,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Payment::class);

        return Inertia::render('billing/payments', [
            'payments' => PaymentResource::collection(
                $this->payments->paginate(PaymentFilterDTO::fromRequest($request)),
            ),
            'refunds' => RefundResource::collection(
                $this->refunds->paginate(RefundFilterDTO::fromRequest($request)),
            ),
            'summary' => $this->payments->deskSummary(),
            'filters' => [
                'search' => $request->input('search'),
                'bill_id' => $request->input('bill_id'),
                'method' => $request->input('method'),
                'order_by' => $request->input('order_by', 'paid_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'methods' => $this->methodOptions(),
            'bills' => BillResource::collection($this->bills->listForSelect())->resolve(),
            'allPayments' => PaymentResource::collection($this->payments->listForSelect())->resolve(),
        ]);
    }

    public function store(StorePaymentRequest $request): RedirectResponse
    {
        Gate::authorize('create', Payment::class);

        $this->payments->create(PaymentDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Payment recorded.'),
        ]);

        return to_route('payments.index');
    }

    public function destroy(Payment $payment): RedirectResponse
    {
        Gate::authorize('delete', $payment);

        $this->payments->delete($payment);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Payment deleted.'),
        ]);

        return to_route('payments.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function methodOptions(): array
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
