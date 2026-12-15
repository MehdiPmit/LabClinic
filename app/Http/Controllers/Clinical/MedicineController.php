<?php

namespace App\Http\Controllers\Clinical;

use App\DTOs\Clinical\MedicineDTO;
use App\DTOs\Clinical\MedicineFilterDTO;
use App\Enums\MedicineStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Clinical\StoreMedicineRequest;
use App\Http\Requests\Clinical\UpdateMedicineRequest;
use App\Http\Resources\Clinical\MedicineResource;
use App\Models\Medicine;
use App\Services\Clinical\MedicineService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MedicineController extends Controller
{
    public function __construct(
        private readonly MedicineService $medicines,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Medicine::class);

        return Inertia::render('clinical/medicines', [
            'medicines' => MedicineResource::collection(
                $this->medicines->paginate(MedicineFilterDTO::fromRequest($request)),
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

    public function store(StoreMedicineRequest $request): RedirectResponse
    {
        Gate::authorize('create', Medicine::class);

        $this->medicines->create(MedicineDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medicine created.'),
        ]);

        return to_route('medicines.index');
    }

    public function update(UpdateMedicineRequest $request, Medicine $medicine): RedirectResponse
    {
        Gate::authorize('update', $medicine);

        $this->medicines->update($medicine, MedicineDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medicine updated.'),
        ]);

        return to_route('medicines.index');
    }

    public function destroy(Medicine $medicine): RedirectResponse
    {
        Gate::authorize('delete', $medicine);

        $this->medicines->delete($medicine);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medicine deleted.'),
        ]);

        return to_route('medicines.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (MedicineStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            MedicineStatus::cases(),
        );
    }
}
