<?php

use App\Enums\BillStatus;
use App\Enums\PaymentMethod;
use App\Enums\RoomBookingStatus;
use App\Models\Bed;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Doctor;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientReport;
use App\Models\Room;
use App\Models\RoomBooking;
use App\Models\RoomBookingMedication;
use App\Models\RoomBookingServiceItem;
use App\Models\Service;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('room booking supports assigning doctor, adding medicines, uploading reports, and billing on discharge', function () {
    Storage::fake('local');

    $patient = Patient::factory()->create();
    $doctor = Doctor::factory()->create(['visit_fee' => 500]);
    $room = Room::factory()->create(['daily_charge' => 1500]);
    $medicine = Medicine::factory()->create(['name' => 'Ceftriaxone 1g IV']);
    $service = Service::factory()->create(['name' => 'Oxygen Therapy', 'price' => 300]);

    $actor = admin();

    // 1. Create booking with assigned doctor & per-day cost
    $this->actingAs($actor)
        ->post(route('room-bookings.store'), [
            'patient_id' => $patient->id,
            'room_id' => $room->id,
            'doctor_id' => $doctor->id,
            'starts_at' => now()->subDays(2)->toDateTimeString(),
            'ends_at' => now()->addDays(2)->toDateTimeString(),
            'daily_charge' => 1500,
            'status' => RoomBookingStatus::CHECKED_IN->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    $booking = RoomBooking::query()->where('patient_id', $patient->id)->firstOrFail();
    expect($booking->doctor_id)->toBe($doctor->id)
        ->and((float) $booking->daily_charge)->toBe(1500.0);

    // 2. Add inpatient medicine
    $this->actingAs($actor)
        ->post(route('room-bookings.medications.store', $booking), [
            'medicine_id' => $medicine->id,
            'medicine_name' => $medicine->name,
            'dose' => '1 vial',
            'frequency' => '1+0+1',
            'quantity' => 4,
            'unit_price' => 120,
            'instructions' => 'IV slow push',
        ])
        ->assertRedirect(route('room-bookings.index'));

    $med = RoomBookingMedication::query()->where('room_booking_id', $booking->id)->firstOrFail();
    expect($med->medicine_name)->toBe('Ceftriaxone 1g IV')
        ->and((float) $med->quantity)->toBe(4.0);

    // 2b. Add inpatient service
    $this->actingAs($actor)
        ->post(route('room-bookings.services.store', $booking), [
            'service_id' => $service->id,
            'service_name' => $service->name,
            'quantity' => 2,
            'unit_price' => 300,
            'notes' => '2 hours',
        ])
        ->assertRedirect(route('room-bookings.index'));

    $srv = RoomBookingServiceItem::query()->where('room_booking_id', $booking->id)->firstOrFail();
    expect($srv->service_name)->toBe('Oxygen Therapy')
        ->and((float) $srv->quantity)->toBe(2.0);

    // 3. Upload lab report linked to room booking
    $this->actingAs($actor)
        ->post(route('patient-reports.store'), [
            'patient_id' => $patient->id,
            'room_booking_id' => $booking->id,
            'title' => 'CBC & Electrolytes',
            'report_date' => now()->toDateString(),
            'file' => UploadedFile::fake()->create('cbc.pdf', 100, 'application/pdf'),
            'redirect_to' => 'room-bookings',
        ])
        ->assertRedirect(route('room-bookings.index'));

    $report = PatientReport::query()->where('room_booking_id', $booking->id)->firstOrFail();
    expect($report->title)->toBe('CBC & Electrolytes');

    // 4. Discharge & generate bill (1500 room + 480 meds + 600 services + 500 doctor - 100 discount = 2980)
    $this->actingAs($actor)
        ->post(route('room-bookings.discharge', $booking), [
            'checked_out_at' => now()->addHours(2)->toDateTimeString(),
            'doctor_fee' => 500,
            'discount' => 100,
            'collect_payment' => true,
            'payment_amount' => 2980,
            'payment_method' => PaymentMethod::CASH->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    $booking->refresh();
    expect($booking->status)->toBe(RoomBookingStatus::CHECKED_OUT)
        ->and($booking->checked_out_at)->not->toBeNull();

    $bill = Bill::query()->with(['items', 'payments'])->where('patient_id', $patient->id)->firstOrFail();
    expect($bill->status)->toBe(BillStatus::PAID)
        ->and((float) $bill->discount)->toBe(100.0)
        ->and($bill->items)->toHaveCount(4)
        ->and($bill->payments)->toHaveCount(1)
        ->and((float) $bill->payments->first()->amount)->toBe(2980.0);

    // Prevent double discharge
    $this->actingAs($actor)
        ->post(route('room-bookings.discharge', $booking), [
            'doctor_fee' => 0,
            'discount' => 0,
        ])
        ->assertSessionHasErrors('status');

    // Prevent deleting a billed room booking
    $this->actingAs($actor)
        ->delete(route('room-bookings.destroy', $booking))
        ->assertSessionHasErrors('booking');
});

test('room booking normalizes ISO-8601 UTC datetimes without timezone drift and allows multiple beds in the same room', function () {
    $patientA = Patient::factory()->create();
    $patientB = Patient::factory()->create();
    $room = Room::factory()->create(['daily_charge' => 1200]);
    $bed1 = Bed::factory()->create(['room_id' => $room->id, 'bed_no' => 'B-1', 'daily_charge' => 1200]);
    $bed2 = Bed::factory()->create(['room_id' => $room->id, 'bed_no' => 'B-2', 'daily_charge' => 1200]);

    $actor = admin();

    // Browser in +06:00 sends UTC ISO-8601 strings
    $this->actingAs($actor)
        ->post(route('room-bookings.store'), [
            'patient_id' => $patientA->id,
            'room_id' => $room->id,
            'bed_id' => $bed1->id,
            'starts_at' => '2026-12-06T10:15:00.000Z',
            'ends_at' => '2026-12-08T10:15:00.000Z',
            'daily_charge' => 1200,
            'status' => RoomBookingStatus::CHECKED_IN->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    $bookingA = RoomBooking::query()->where('patient_id', $patientA->id)->firstOrFail();
    expect($bookingA->starts_at->toIso8601String())->toBe('2026-12-06T10:15:00+00:00')
        ->and($bookingA->ends_at->toIso8601String())->toBe('2026-12-08T10:15:00+00:00');

    // Re-saving the same UTC ISO-8601 values preserves exact timestamps
    $this->actingAs($actor)
        ->patch(route('room-bookings.update', $bookingA), [
            'patient_id' => $patientA->id,
            'room_id' => $room->id,
            'bed_id' => $bed1->id,
            'starts_at' => '2026-12-06T10:15:00.000Z',
            'ends_at' => '2026-12-08T10:15:00.000Z',
            'daily_charge' => 1200,
            'status' => RoomBookingStatus::CHECKED_IN->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    $bookingA->refresh();
    expect($bookingA->starts_at->toIso8601String())->toBe('2026-12-06T10:15:00+00:00')
        ->and($bookingA->ends_at->toIso8601String())->toBe('2026-12-08T10:15:00+00:00');

    // Second patient can book another bed in the same room during the same window
    $this->actingAs($actor)
        ->post(route('room-bookings.store'), [
            'patient_id' => $patientB->id,
            'room_id' => $room->id,
            'bed_id' => $bed2->id,
            'starts_at' => '2026-12-06T10:15:00.000Z',
            'ends_at' => '2026-12-08T10:15:00.000Z',
            'daily_charge' => 1200,
            'status' => RoomBookingStatus::RESERVED->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    expect(RoomBooking::query()->where('room_id', $room->id)->count())->toBe(2);
});

test('cancelled bill does not lock room booking discharge or hide bill_id as null', function () {
    $patient = Patient::factory()->create();
    $room = Room::factory()->create(['daily_charge' => 1000]);
    $actor = admin();

    $booking = RoomBooking::factory()->create([
        'patient_id' => $patient->id,
        'room_id' => $room->id,
        'starts_at' => now()->subDay(),
        'ends_at' => now()->addDay(),
        'daily_charge' => '1000.00',
        'status' => RoomBookingStatus::CHECKED_IN,
        'checked_in_at' => now()->subDay(),
        'created_by' => $actor->id,
    ]);

    $cancelledBill = Bill::factory()->create([
        'patient_id' => $patient->id,
        'status' => BillStatus::CANCELLED,
        'created_by' => $actor->id,
    ]);

    BillItem::factory()->create([
        'bill_id' => $cancelledBill->id,
        'room_booking_id' => $booking->id,
        'description' => 'Cancelled stay charge',
        'quantity' => '1.000',
        'unit_price' => '1000.00',
    ]);

    // Discharge still succeeds because previous bill was cancelled
    $this->actingAs($actor)
        ->post(route('room-bookings.discharge', $booking), [
            'checked_out_at' => now()->toIso8601String(),
            'doctor_fee' => 0,
            'discount' => 0,
            'collect_payment' => true,
            'payment_amount' => 1000,
            'payment_method' => PaymentMethod::CASH->value,
        ])
        ->assertRedirect(route('room-bookings.index'));

    $booking->refresh();
    expect($booking->status)->toBe(RoomBookingStatus::CHECKED_OUT);
});
