<?php

namespace App\Http\Controllers\Billing;

use App\DTOs\Billing\ServiceDTO;
use App\DTOs\Billing\ServiceFilterDTO;
use App\Enums\ServiceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\StoreServiceRequest;
use App\Http\Requests\Billing\UpdateServiceRequest;
use App\Http\Resources\Billing\ServiceResource;
use App\Models\Service;
use App\Services\Billing\ServiceCatalogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function __construct(
        private readonly ServiceCatalogService $services,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Service::class);

        return Inertia::render('billing/services', [
            'services' => ServiceResource::collection(
                $this->services->paginate(ServiceFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'name'),
                'order_direction' => $request->input('order_direction', 'asc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function store(StoreServiceRequest $request): RedirectResponse
    {
        Gate::authorize('create', Service::class);

        $this->services->create(ServiceDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Service created.'),
        ]);

        return to_route('services.index');
    }

    public function update(UpdateServiceRequest $request, Service $service): RedirectResponse
    {
        Gate::authorize('update', $service);

        $this->services->update($service, ServiceDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Service updated.'),
        ]);

        return to_route('services.index');
    }

    public function destroy(Service $service): RedirectResponse
    {
        Gate::authorize('delete', $service);

        $this->services->delete($service);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Service deleted.'),
        ]);

        return to_route('services.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (ServiceStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            ServiceStatus::cases(),
        );
    }
}
