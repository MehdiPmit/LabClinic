<?php

namespace App\Http\Controllers\Room;

use App\DTOs\Room\RoomTypeDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\StoreRoomTypeRequest;
use App\Http\Requests\Room\UpdateRoomTypeRequest;
use App\Models\RoomType;
use App\Services\Room\RoomTypeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class RoomTypeController extends Controller
{
    public function __construct(
        private readonly RoomTypeService $roomTypes,
    ) {}

    public function store(StoreRoomTypeRequest $request): RedirectResponse
    {
        Gate::authorize('create', RoomType::class);

        $this->roomTypes->create(RoomTypeDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room type created.'),
        ]);

        return to_route('rooms.index');
    }

    public function update(UpdateRoomTypeRequest $request, RoomType $roomType): RedirectResponse
    {
        Gate::authorize('update', $roomType);

        $this->roomTypes->update($roomType, RoomTypeDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room type updated.'),
        ]);

        return to_route('rooms.index');
    }

    public function destroy(RoomType $roomType): RedirectResponse
    {
        Gate::authorize('delete', $roomType);

        $this->roomTypes->delete($roomType);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room type deleted.'),
        ]);

        return to_route('rooms.index');
    }
}
