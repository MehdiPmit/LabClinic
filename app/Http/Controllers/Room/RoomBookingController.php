<?php

namespace App\Http\Controllers\Room;

use App\DTOs\Room\DischargeRoomBookingDTO;
use App\DTOs\Room\RoomBookingDTO;
use App\DTOs\Room\RoomBookingFilterDTO;
use App\DTOs\Room\RoomBookingMedicationDTO;
use App\DTOs\Room\RoomBookingServiceItemDTO;
use App\Enums\PaymentMethod;
use App\Enums\RoomBookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\DischargeRoomBookingRequest;
use App\Http\Requests\Room\StoreRoomBookingMedicationRequest;
use App\Http\Requests\Room\StoreRoomBookingRequest;
use App\Http\Requests\Room\StoreRoomBookingServiceItemRequest;
use App\Http\Requests\Room\UpdateRoomBookingRequest;
use App\Http\Resources\Billing\ServiceResource;
use App\Http\Resources\Clinical\MedicineResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\Room\BedResource;
use App\Http\Resources\Room\RoomBookingResource;
use App\Http\Resources\Room\RoomResource;
use App\Models\RoomBooking;
use App\Models\RoomBookingMedication;
use App\Models\RoomBookingServiceItem;
use App\Services\Billing\ServiceCatalogService;
use App\Services\Clinical\MedicineService;
use App\Services\Doctor\DoctorService;
use App\Services\Patient\PatientService;
use App\Services\Room\BedService;
use App\Services\Room\RoomBookingService;
use App\Services\Room\RoomService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RoomBookingController extends Controller
{
    public function __construct(
        private readonly RoomBookingService $bookings,
        private readonly PatientService $patients,
        private readonly RoomService $rooms,
        private readonly BedService $beds,
        private readonly DoctorService $doctors,
        private readonly MedicineService $medicines,
        private readonly ServiceCatalogService $services,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', RoomBooking::class);

        return Inertia::render('rooms/bookings', [
            'bookings' => RoomBookingResource::collection(
                $this->bookings->paginate(RoomBookingFilterDTO::fromRequest($request)),
            ),
            'filters' => [
                'search' => $request->input('search'),
                'patient_id' => $request->input('patient_id'),
                'room_id' => $request->input('room_id'),
                'status' => $request->input('status'),
                'order_by' => $request->input('order_by', 'starts_at'),
                'order_direction' => $request->input('order_direction', 'desc'),
                'per_page' => $request->input('per_page'),
                'page' => $request->input('page'),
            ],
            'statuses' => $this->statusOptions(),
            'paymentMethods' => $this->paymentMethodOptions(),
            'activeBookingId' => $request->filled('booking') ? $request->integer('booking') : null,
            'patients' => PatientResource::collection($this->patients->listAll())->resolve(),
            'rooms' => RoomResource::collection($this->rooms->listAll())->resolve(),
            'beds' => BedResource::collection($this->beds->listAll())->resolve(),
            'doctors' => DoctorResource::collection($this->doctors->listAll())->resolve(),
            'medicines' => MedicineResource::collection($this->medicines->listAll())->resolve(),
            'services' => ServiceResource::collection($this->services->listAll())->resolve(),
        ]);
    }

    public function show(RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('view', $roomBooking);

        return to_route('room-bookings.index', ['booking' => $roomBooking->id]);
    }

    public function store(StoreRoomBookingRequest $request): RedirectResponse
    {
        Gate::authorize('create', RoomBooking::class);

        $this->bookings->create(RoomBookingDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room booking created.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function update(UpdateRoomBookingRequest $request, RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $this->bookings->update($roomBooking, RoomBookingDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room booking updated.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function destroy(RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('delete', $roomBooking);

        $this->bookings->delete($roomBooking);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Room booking deleted.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function storeMedication(StoreRoomBookingMedicationRequest $request, RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $this->bookings->addMedication($roomBooking, RoomBookingMedicationDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medicine added to admission.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function destroyMedication(RoomBooking $roomBooking, RoomBookingMedication $medication): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $this->bookings->removeMedication($roomBooking, $medication);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Medicine removed from admission.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function storeService(StoreRoomBookingServiceItemRequest $request, RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $this->bookings->addServiceItem($roomBooking, RoomBookingServiceItemDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Service added to admission.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function destroyService(RoomBooking $roomBooking, RoomBookingServiceItem $serviceItem): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $this->bookings->removeServiceItem($roomBooking, $serviceItem);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Service removed from admission.'),
        ]);

        return to_route('room-bookings.index');
    }

    public function discharge(DischargeRoomBookingRequest $request, RoomBooking $roomBooking): RedirectResponse
    {
        Gate::authorize('update', $roomBooking);

        $result = $this->bookings->discharge($roomBooking, DischargeRoomBookingDTO::fromRequest($request));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Patient discharged and bill :bill generated.', ['bill' => $result['bill']->bill_no]),
        ]);

        return to_route('room-bookings.index');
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

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (RoomBookingStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            RoomBookingStatus::cases(),
        );
    }
}
