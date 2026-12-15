<?php

namespace App\Http\Controllers\Room;

use App\DTOs\Room\BedFilterDTO;
use App\DTOs\Room\RoomBlockFilterDTO;
use App\DTOs\Room\RoomDTO;
use App\DTOs\Room\RoomFilterDTO;
use App\DTOs\Room\RoomTypeFilterDTO;
use App\Enums\BedStatus;
use App\Enums\RoomStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\StoreRoomRequest;
use App\Http\Requests\Room\UpdateRoomRequest;
use App\Http\Resources\Room\BedResource;
use App\Http\Resources\Room\RoomBlockResource;
use App\Http\Resources\Room\RoomResource;
use App\Http\Resources\Room\RoomTypeResource;
use App\Models\Room;
use App\Services\Room\BedService;
use App\Services\Room\RoomBlockService;
use App\Services\Room\RoomService;
use App\Services\Room\RoomTypeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function __construct(
        private readonly RoomService $rooms,
        private readonly RoomTypeService $roomTypes,
        private readonly BedService $beds,
        private readonly RoomBlockService $blocks,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Room::class);

        return Inertia::render('rooms/index', [
            'rooms' => RoomResource::collection(
                $this->rooms->paginate(RoomFilterDTO::fromRequest($request)),
            ),
            'roomTypes' => RoomTypeResource::collection(
                $this->roomTypes->paginate(RoomTypeFilterDTO::fromRequest($request)),
            ),
            'beds' => BedResource::collection(
                $this->beds->paginate(BedFilterDTO::fromRequest($request)),
            ),
            'roomBlocks' => RoomBlockResource::collection(
                $this->blocks->paginate(RoomBlockFilterDTO::fromRequest($request)),
            ),
            'allRoomTypes' => RoomTypeResource::collection($this->roomTypes->listAll())->resolve(),
            'allRooms' => RoomResource::collection($this->rooms->listAll())->resolve(),
            'allBeds' => BedResource::collection($this->beds->listAll())->resolve(),
            'filters' => [
                'search' => $request->input('search'),
                'room_type_id' => $request->input('room_type_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'room_no'),
                'order_direction' => $request->input('order_direction', 'asc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'roomStatuses' => $this->roomStatusOptions(),
            'bedStatuses' => $this->bedStatusOptions(),
        ]);
    }

    public function store(StoreRoomRequest $request): RedirectResponse
    {
        Gate::authorize('create', Room::class);

        $this->rooms->create(RoomDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room created.'),
        ]);

        return to_route('rooms.index');
    }

    public function update(UpdateRoomRequest $request, Room $room): RedirectResponse
    {
        Gate::authorize('update', $room);

        $this->rooms->update($room, RoomDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room updated.'),
        ]);

        return to_route('rooms.index');
    }

    public function destroy(Room $room): RedirectResponse
    {
        Gate::authorize('delete', $room);

        $this->rooms->delete($room);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room deleted.'),
        ]);

        return to_route('rooms.index');
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function roomStatusOptions(): array
    {
        return array_map(
            fn (RoomStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            RoomStatus::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function bedStatusOptions(): array
    {
        return array_map(
            fn (BedStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            BedStatus::cases(),
        );
    }
}
