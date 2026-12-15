<?php

namespace App\Http\Controllers\Room;

use App\DTOs\Room\RoomBlockDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\StoreRoomBlockRequest;
use App\Http\Requests\Room\UpdateRoomBlockRequest;
use App\Models\RoomBlock;
use App\Services\Room\RoomBlockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class RoomBlockController extends Controller
{
    public function __construct(
        private readonly RoomBlockService $blocks,
    ) {}

    public function store(StoreRoomBlockRequest $request): RedirectResponse
    {
        Gate::authorize('create', RoomBlock::class);

        $this->blocks->create(RoomBlockDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room block created.'),
        ]);

        return to_route('rooms.index');
    }

    public function update(UpdateRoomBlockRequest $request, RoomBlock $roomBlock): RedirectResponse
    {
        Gate::authorize('update', $roomBlock);

        $this->blocks->update($roomBlock, RoomBlockDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room block updated.'),
        ]);

        return to_route('rooms.index');
    }

    public function destroy(RoomBlock $roomBlock): RedirectResponse
    {
        Gate::authorize('delete', $roomBlock);

        $this->blocks->delete($roomBlock);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room block deleted.'),
        ]);

        return to_route('rooms.index');
    }
}
