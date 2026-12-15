<?php

namespace App\Http\Controllers\Billing;

use App\DTOs\Billing\RefundDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\StoreRefundRequest;
use App\Models\Refund;
use App\Services\Billing\RefundService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class RefundController extends Controller
{
    public function __construct(
        private readonly RefundService $refunds,
    ) {}

    public function store(StoreRefundRequest $request): RedirectResponse
    {
        Gate::authorize('create', Refund::class);

        $this->refunds->create(RefundDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Refund processed.'),
        ]);

        return to_route('payments.index');
    }

    public function destroy(Refund $refund): RedirectResponse
    {
        Gate::authorize('delete', $refund);

        $this->refunds->delete($refund);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Refund deleted.'),
        ]);

        return to_route('payments.index');
    }
}
