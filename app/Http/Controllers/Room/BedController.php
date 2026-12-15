<?php

namespace App\Http\Controllers\Room;

use App\DTOs\Room\BedDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\StoreBedRequest;
use App\Http\Requests\Room\UpdateBedRequest;
use App\Models\Bed;
use App\Services\Room\BedService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class BedController extends Controller
{
    public function __construct(
        private readonly BedService $beds,
    ) {}

    public function store(StoreBedRequest $request): RedirectResponse
    {
        Gate::authorize('create', Bed::class);

        $this->beds->create(BedDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bed created.'),
        ]);

        return to_route('rooms.index');
    }

    public function update(UpdateBedRequest $request, Bed $bed): RedirectResponse
    {
        Gate::authorize('update', $bed);

        $this->beds->update($bed, BedDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bed updated.'),
        ]);

        return to_route('rooms.index');
    }

    public function destroy(Bed $bed): RedirectResponse
    {
        Gate::authorize('delete', $bed);

        $this->beds->delete($bed);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Bed deleted.'),
        ]);

        return to_route('rooms.index');
    }
}
