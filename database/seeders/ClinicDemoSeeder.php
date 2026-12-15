<?php

namespace Database\Seeders;

use App\Enums\AppointmentStatus;
use App\Enums\BedStatus;
use App\Enums\BillStatus;
use App\Enums\ComplaintStatus;
use App\Enums\DepartmentStatus;
use App\Enums\DoctorReviewStatus;
use App\Enums\DoctorSlotStatus;
use App\Enums\DoctorStatus;
use App\Enums\FollowUpStatus;
use App\Enums\MedicationScheduleStatus;
use App\Enums\MedicineStatus;
use App\Enums\PatientMatchDecision;
use App\Enums\PaymentMethod;
use App\Enums\PrescriptionStatus;
use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use App\Enums\RoomBookingStatus;
use App\Enums\RoomStatus;
use App\Enums\ServiceStatus;
use App\Enums\SmsAttemptStatus;
use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\Bed;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\ClinicSetting;
use App\Models\Complaint;
use App\Models\Consultation;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\DoctorLeave;
use App\Models\DoctorReview;
use App\Models\DoctorSchedule;
use App\Models\DoctorSlot;
use App\Models\Feedback;
use App\Models\FollowUp;
use App\Models\MedicationSchedule;
use App\Models\MedicationTime;
use App\Models\Medicine;
use App\Models\Patient;
use App\Models\PatientMatchReview;
use App\Models\PatientReport;
use App\Models\Payment;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\QrCode;
use App\Models\Refund;
use App\Models\Reminder;
use App\Models\ReminderPreference;
use App\Models\Room;
use App\Models\RoomBlock;
use App\Models\RoomBooking;
use App\Models\RoomType;
use App\Models\Service;
use App\Models\SmsAttempt;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ClinicDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            return;
        }

        $this->call(UserSeeder::class);

        $staffUser = User::query()->where('email', 'superadmin@example.test')->firstOrFail();

        DB::transaction(function () use ($staffUser): void {
            $demoPassword = Hash::make('123456');

            // Admin & clinic staff accounts
            $adminUsers = collect([
                ['name' => 'Clinic Admin', 'email' => 'admin@example.test'],
                ['name' => 'Front Desk Staff', 'email' => 'reception@example.test'],
                ['name' => 'Billing Officer', 'email' => 'billing@example.test'],
            ])->map(function (array $attrs) use ($demoPassword): User {
                $user = User::query()->where('email', $attrs['email'])->first()
                    ?? User::factory()->create([
                        'name' => $attrs['name'],
                        'email' => $attrs['email'],
                        'password' => $demoPassword,
                    ]);

                if (! $user->hasRole(UserRole::ADMIN->value)) {
                    $user->assignRole(UserRole::ADMIN->value);
                }

                return $user;
            });

            $actors = $adminUsers->push($staffUser);

            // 1. Departments
            $departmentDefs = [
                ['name' => 'Cardiology', 'status' => DepartmentStatus::ACTIVE],
                ['name' => 'General Medicine', 'status' => DepartmentStatus::ACTIVE],
                ['name' => 'Pediatrics', 'status' => DepartmentStatus::ACTIVE],
                ['name' => 'Orthopedics', 'status' => DepartmentStatus::ACTIVE],
                ['name' => 'Neurology', 'status' => DepartmentStatus::ACTIVE],
                ['name' => 'Dermatology', 'status' => DepartmentStatus::INACTIVE],
            ];

            $departments = collect($departmentDefs)->map(fn (array $dept): Department => Department::query()->firstOrCreate(
                ['name' => $dept['name']],
                ['status' => $dept['status']],
            ));

            $activeDepartments = $departments->where('status', DepartmentStatus::ACTIVE)->values();

            // 2. Doctors (linked to User accounts; first doctor is doctor@example.test)
            $doctorNames = [
                'Dr. Ayesha Rahman',
                'Dr. Tanvir Ahmed',
                'Dr. Farhana Kabir',
                'Dr. Mahmudul Hasan',
                'Dr. Nusrat Jahan',
                'Dr. Kamrul Islam',
                'Dr. Sadia Afrin',
                'Dr. Rafiq Chowdhury',
            ];

            $doctors = collect($doctorNames)->values()->map(function (string $name, int $idx) use ($activeDepartments, $demoPassword): Doctor {
                $email = $idx === 0
                    ? 'doctor@example.test'
                    : str($name)->slug()->toString().'@clinic.test';

                $user = User::query()->where('email', $email)->first()
                    ?? User::factory()->create([
                        'name' => $name,
                        'email' => $email,
                        'password' => $demoPassword,
                    ]);

                if (! $user->hasRole(UserRole::DOCTOR->value)) {
                    $user->assignRole(UserRole::DOCTOR->value);
                }

                /** @var Department $dept */
                $dept = $activeDepartments[$idx % $activeDepartments->count()];

                return Doctor::query()->where('user_id', $user->id)->first()
                    ?? Doctor::factory()->create([
                        'user_id' => $user->id,
                        'department_id' => $dept->id,
                        'visit_fee' => (string) (500 + ($idx % 4) * 250).'.00',
                        'status' => $idx === 7 ? DoctorStatus::ON_LEAVE : DoctorStatus::ACTIVE,
                    ]);
            });

            // 3. Doctor Schedules, Leaves & Slots
            $baseDate = CarbonImmutable::today()->addDay();
            $allSlots = collect();

            foreach ($doctors as $dIdx => $doctor) {
                if ($doctor->schedules()->count() === 0) {
                    foreach ([0, 1, 2, 3, 4] as $dayOffset) {
                        $weekday = ($dIdx + $dayOffset) % 7;
                        DoctorSchedule::factory()->create([
                            'doctor_id' => $doctor->id,
                            'weekday' => $weekday,
                            'start_time' => '09:00:00',
                            'end_time' => '13:00:00',
                            'slot_minutes' => 20,
                        ]);
                    }
                }

                if ($dIdx < 3 && $doctor->leaves()->count() === 0) {
                    $leaveStart = $baseDate->addDays(4 + $dIdx)->setTime(10, 0);
                    DoctorLeave::factory()->create([
                        'doctor_id' => $doctor->id,
                        'starts_at' => $leaveStart,
                        'ends_at' => $leaveStart->addHours(4),
                        'reason' => fake()->randomElement(['Medical conference', 'Academic seminar', 'Personal leave']),
                    ]);
                }

                if ($doctor->slots()->count() === 0) {
                    for ($day = 0; $day < 3; $day++) {
                        for ($slotIdx = 0; $slotIdx < 4; $slotIdx++) {
                            $startsAt = $baseDate->addDays($day)->setTime(9 + intdiv($slotIdx * 20, 60), ($slotIdx * 20) % 60);
                            $slot = DoctorSlot::factory()->create([
                                'doctor_id' => $doctor->id,
                                'starts_at' => $startsAt,
                                'ends_at' => $startsAt->addMinutes(20),
                                'status' => $day === 2 && $slotIdx === 3
                                    ? DoctorSlotStatus::BLOCKED
                                    : DoctorSlotStatus::AVAILABLE,
                            ]);
                            $allSlots->push($slot);
                        }
                    }
                } else {
                    $allSlots = $allSlots->merge($doctor->slots()->get());
                }
            }

            // 4. Patients, Demo Patient Account, Match Reviews & Reminder Preferences
            $existingPatients = Patient::query()->count();
            if ($existingPatients < 15) {
                Patient::factory()
                    ->count(15 - $existingPatients)
                    ->create([
                        'created_by' => fn (): int => $actors->random()->id,
                    ]);
            }

            $patients = Patient::query()->orderBy('id')->get();

            $patientUser = User::query()->where('email', 'patient@example.test')->first()
                ?? User::factory()->create([
                    'name' => 'Demo Patient',
                    'email' => 'patient@example.test',
                    'password' => $demoPassword,
                ]);

            if (! $patientUser->hasRole(UserRole::PATIENT->value)) {
                $patientUser->assignRole(UserRole::PATIENT->value);
            }

            // Link patient@example.test to patient index 7 (has consultation, prescription,
            // active medication schedules, report, follow-up, and bill)
            $linkedPatient = $patients->get(7) ?? $patients->first();
            if ($linkedPatient instanceof Patient && $linkedPatient->user_id !== $patientUser->id) {
                $linkedPatient->update([
                    'user_id' => $patientUser->id,
                    'name' => 'Demo Patient',
                ]);
            }

            if (PatientMatchReview::query()->count() === 0 && $patients->count() >= 6) {
                foreach ([0, 2, 4] as $pairIndex) {
                    PatientMatchReview::factory()->create([
                        'patient_id' => $patients[$pairIndex]->id,
                        'candidate_id' => $patients[$pairIndex + 1]->id,
                        'decision' => $pairIndex === 2
                            ? PatientMatchDecision::SAME_PATIENT
                            : PatientMatchDecision::DIFFERENT_PERSON,
                        'reviewed_by' => $actors->random()->id,
                    ]);
                }
            }

            foreach ($patients->take(12) as $pIdx => $patient) {
                ReminderPreference::query()->firstOrCreate(
                    ['patient_id' => $patient->id],
                    [
                        'medicine_sms' => $pIdx % 4 !== 0,
                        'visit_sms' => true,
                        'followup_sms' => $pIdx % 3 !== 0,
                    ],
                );
            }

            // 5. Appointments & Appointment History
            $availableSlots = $allSlots->where('status', DoctorSlotStatus::AVAILABLE)->values();
            $appointments = Appointment::query()->get();

            if ($appointments->isEmpty()) {
                $statusPlan = [
                    AppointmentStatus::REQUESTED,
                    AppointmentStatus::REQUESTED,
                    AppointmentStatus::CONFIRMED,
                    AppointmentStatus::CONFIRMED,
                    AppointmentStatus::CONFIRMED,
                    AppointmentStatus::CHECKED_IN,
                    AppointmentStatus::CHECKED_IN,
                    AppointmentStatus::IN_CONSULTATION,
                    AppointmentStatus::IN_CONSULTATION,
                    AppointmentStatus::COMPLETED,
                    AppointmentStatus::COMPLETED,
                    AppointmentStatus::COMPLETED,
                    AppointmentStatus::COMPLETED,
                    AppointmentStatus::COMPLETED,
                    AppointmentStatus::CANCELLED,
                    AppointmentStatus::NO_SHOW,
                ];

                $queueCounter = 1;

                foreach ($statusPlan as $idx => $status) {
                    /** @var DoctorSlot|null $slot */
                    $slot = $availableSlots->get($idx);
                    /** @var Doctor $doctor */
                    $doctor = $slot instanceof DoctorSlot
                        ? ($doctors->firstWhere('id', $slot->doctor_id) ?? $doctors->firstOrFail())
                        : $doctors[$idx % $doctors->count()];
                    $patient = $patients[$idx % $patients->count()];
                    $actor = $actors->random();

                    $locksSlot = $slot instanceof DoctorSlot && in_array($status, [
                        AppointmentStatus::REQUESTED,
                        AppointmentStatus::CONFIRMED,
                        AppointmentStatus::CHECKED_IN,
                        AppointmentStatus::IN_CONSULTATION,
                    ], true);

                    if ($locksSlot) {
                        $slot->update(['status' => DoctorSlotStatus::BOOKED]);
                    }

                    $checkedIn = in_array($status, [
                        AppointmentStatus::CHECKED_IN,
                        AppointmentStatus::IN_CONSULTATION,
                        AppointmentStatus::COMPLETED,
                    ], true);

                    $appointment = Appointment::factory()->create([
                        'patient_id' => $patient->id,
                        'doctor_id' => $doctor->id,
                        'slot_id' => $slot?->id,
                        'active_slot_id' => $locksSlot ? $slot->id : null,
                        'status' => $status,
                        'requested_at' => now()->subDays(max(0, 5 - intdiv($idx, 3))),
                        'booked_fee' => $doctor->visit_fee,
                        'checked_in_at' => $checkedIn ? now()->subHours(2) : null,
                        'queue_no' => $checkedIn ? $queueCounter++ : null,
                        'created_by' => $actor->id,
                    ]);

                    AppointmentHistory::factory()->create([
                        'appointment_id' => $appointment->id,
                        'old_slot_id' => null,
                        'new_slot_id' => $slot?->id,
                        'status' => $status,
                        'reason' => match ($status) {
                            AppointmentStatus::CANCELLED => 'Patient requested cancellation.',
                            AppointmentStatus::NO_SHOW => 'Patient did not arrive within grace window.',
                            default => 'Scheduled via front desk.',
                        },
                        'changed_by' => $actor->id,
                    ]);

                    $appointments->push($appointment);
                }
            }

            // 6. Medicines
            $medicineList = [
                ['name' => 'Paracetamol 500mg', 'mrp' => '12.00', 'pack' => 10, 'piece' => '1.20', 'url' => 'https://medlineplus.gov/druginfo/meds/a681004.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Amoxicillin 500mg', 'mrp' => '80.00', 'pack' => 10, 'piece' => '8.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a685001.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Azithromycin 500mg', 'mrp' => '105.00', 'pack' => 3, 'piece' => '35.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a697037.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Omeprazole 20mg', 'mrp' => '60.00', 'pack' => 10, 'piece' => '6.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a693050.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Metformin 500mg', 'mrp' => '40.00', 'pack' => 10, 'piece' => '4.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a696005.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Atorvastatin 10mg', 'mrp' => '120.00', 'pack' => 10, 'piece' => '12.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a600045.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Amlodipine 5mg', 'mrp' => '50.00', 'pack' => 10, 'piece' => '5.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a692044.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Losartan 50mg', 'mrp' => '100.00', 'pack' => 10, 'piece' => '10.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a695008.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Cetirizine 10mg', 'mrp' => '30.00', 'pack' => 10, 'piece' => '3.00', 'url' => 'https://medlineplus.gov/druginfo/meds/a698026.html', 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Montelukast 10mg', 'mrp' => '160.00', 'pack' => 10, 'piece' => '16.00', 'url' => null, 'status' => MedicineStatus::ACTIVE],
                ['name' => 'Ciprofloxacin 500mg', 'mrp' => '150.00', 'pack' => 10, 'piece' => '15.00', 'url' => null, 'status' => MedicineStatus::INACTIVE],
            ];

            $medicines = collect($medicineList)->map(fn (array $med): Medicine => Medicine::query()->firstOrCreate(
                ['name' => $med['name']],
                [
                    'mrp_price' => $med['mrp'],
                    'pack_size' => $med['pack'],
                    'piece_price' => $med['piece'],
                    'information_url' => $med['url'],
                    'status' => $med['status'],
                ],
            ));

            $activeMedicines = $medicines->where('status', MedicineStatus::ACTIVE)->values();

            // 7. Consultations, Prescriptions, Patient Reports & Follow-ups
            $clinicalAppointments = $appointments->filter(fn (Appointment $a): bool => in_array($a->status, [
                AppointmentStatus::IN_CONSULTATION,
                AppointmentStatus::COMPLETED,
            ], true))->values();

            $diagnoses = [
                'Acute upper respiratory tract infection',
                'Essential hypertension (stage 1)',
                'Type 2 diabetes mellitus follow-up',
                'Gastroesophageal reflux disease',
                'Seasonal allergic rhinitis',
                'Lumbar muscle strain',
                'Tension-type headache',
            ];

            $consultations = $clinicalAppointments->values()->map(function (Appointment $appt, int $cIdx) use ($diagnoses): Consultation {
                $isCompleted = $appt->status === AppointmentStatus::COMPLETED;

                return Consultation::query()->firstOrCreate(
                    ['appointment_id' => $appt->id],
                    [
                        'symptoms' => fake()->randomElement([
                            'Mild fever and dry cough for 3 days',
                            'Occasional headache and dizziness',
                            'Epigastric burning after meals',
                            'Lower back stiffness since last week',
                            'Sneezing and nasal congestion',
                        ]),
                        'observations' => 'BP 125/80 mmHg, Pulse 76 bpm, SpO2 98%, Temp 98.6 F.',
                        'diagnosis' => $diagnoses[$cIdx % count($diagnoses)],
                        'treatment_notes' => 'Advise hydration, rest, and regular medication adherence.',
                        'completed_at' => $isCompleted ? now()->subHours(1) : null,
                    ],
                );
            })->values();

            foreach ($consultations->take(6) as $rxIdx => $consultation) {
                if ($consultation->prescriptions()->count() > 0) {
                    continue;
                }

                $rxStatus = match ($rxIdx) {
                    0 => PrescriptionStatus::SHARED,
                    1, 2 => PrescriptionStatus::ISSUED,
                    default => PrescriptionStatus::SHARED,
                };

                $prescription = Prescription::factory()->create([
                    'consultation_id' => $consultation->id,
                    'issued_at' => now()->subDays(max(0, 4 - $rxIdx)),
                    'status' => $rxStatus,
                    'shared_at' => $rxStatus === PrescriptionStatus::SHARED ? now()->subHours(2) : null,
                ]);

                foreach (range(0, 2) as $itemIdx) {
                    /** @var Medicine $med */
                    $med = $activeMedicines[($rxIdx + $itemIdx) % $activeMedicines->count()];
                    PrescriptionItem::factory()->create([
                        'prescription_id' => $prescription->id,
                        'medicine_id' => $med->id,
                        'medicine_name' => $med->name,
                        'dose' => fake()->randomElement(['1 tablet', '1 capsule', '10 ml']),
                        'frequency' => fake()->randomElement(['1+0+1', '1+1+1', '0+0+1']),
                        'duration' => fake()->randomElement(['5 days', '7 days', '14 days', '30 days']),
                        'instructions' => fake()->randomElement(['After meals', 'Before breakfast', 'At bedtime']),
                        'information_url' => $med->information_url,
                    ]);
                }
            }

            if (PatientReport::query()->count() === 0) {
                $reportTitles = [
                    'Complete Blood Count (CBC)',
                    'Lipid Profile Panel',
                    'Chest X-Ray PA View',
                    'HbA1c Glycated Hemoglobin',
                    'ECG 12-Lead Report',
                    'Liver Function Test (LFT)',
                    'Thyroid Function Panel (TSH)',
                    'Abdominal Ultrasound',
                ];

                foreach ($reportTitles as $rIdx => $title) {
                    $patient = $patients[$rIdx % $patients->count()];
                    /** @var Consultation|null $consultation */
                    $consultation = $consultations->isNotEmpty()
                        ? $consultations->get($rIdx % $consultations->count())
                        : null;
                    $storageKey = 'patient-reports/sample-report-'.($rIdx + 1).'.txt';

                    Storage::disk('local')->put(
                        $storageKey,
                        "LabClinic Diagnostic Report\nTitle: {$title}\nPatient: {$patient->name} ({$patient->patient_no})\nDate: ".now()->subDays($rIdx)->toDateString()."\nSummary: Within normal clinical reference limits.\n",
                    );

                    PatientReport::factory()->create([
                        'patient_id' => $patient->id,
                        'consultation_id' => $consultation?->id,
                        'title' => $title,
                        'storage_key' => $storageKey,
                        'mime_type' => 'text/plain',
                        'report_date' => now()->subDays($rIdx)->toDateString(),
                        'shared_at' => $rIdx % 2 === 0 ? now()->subHours(6) : null,
                        'uploaded_by' => $actors->random()->id,
                    ]);
                }
            }

            if (FollowUp::query()->count() === 0) {
                $fuStatuses = [
                    FollowUpStatus::PENDING,
                    FollowUpStatus::PENDING,
                    FollowUpStatus::COMPLETED,
                    FollowUpStatus::MISSED,
                    FollowUpStatus::CANCELLED,
                    FollowUpStatus::PENDING,
                ];

                foreach ($consultations->take(6) as $fIdx => $consultation) {
                    $status = $fuStatuses[$fIdx % count($fuStatuses)];
                    FollowUp::factory()->create([
                        'consultation_id' => $consultation->id,
                        'visit_date' => $status === FollowUpStatus::PENDING
                            ? now()->addDays($fIdx + 3)->toDateString()
                            : now()->subDays($fIdx + 1)->toDateString(),
                        'status' => $status,
                        'notes' => fake()->randomElement([
                            'Review blood pressure chart and lab results.',
                            'Assess symptom resolution after antibiotic course.',
                            'Repeat fasting blood glucose before visit.',
                        ]),
                    ]);
                }
            }

            // 8. Room Types, Rooms, Beds, Room Blocks & Room Bookings
            $roomTypeDefs = [
                ['name' => 'General Ward', 'description' => 'Shared inpatient ward with nursing care'],
                ['name' => 'Semi-Private Cabin', 'description' => 'Two-bed semi-private cabin'],
                ['name' => 'Private Suite', 'description' => 'Single occupancy deluxe patient room'],
                ['name' => 'ICU', 'description' => 'Intensive care monitoring unit'],
            ];

            $roomTypes = collect($roomTypeDefs)->map(fn (array $rt): RoomType => RoomType::query()->firstOrCreate(
                ['name' => $rt['name']],
                ['description' => $rt['description']],
            ));

            $roomDefs = [
                ['room_no' => 'W-101', 'type' => 0, 'charge' => '800.00', 'status' => RoomStatus::AVAILABLE, 'beds' => 4],
                ['room_no' => 'W-102', 'type' => 0, 'charge' => '800.00', 'status' => RoomStatus::OCCUPIED, 'beds' => 4],
                ['room_no' => 'SP-201', 'type' => 1, 'charge' => '1800.00', 'status' => RoomStatus::AVAILABLE, 'beds' => 2],
                ['room_no' => 'SP-202', 'type' => 1, 'charge' => '1800.00', 'status' => RoomStatus::AVAILABLE, 'beds' => 2],
                ['room_no' => 'PR-301', 'type' => 2, 'charge' => '3500.00', 'status' => RoomStatus::OCCUPIED, 'beds' => 0],
                ['room_no' => 'PR-302', 'type' => 2, 'charge' => '3500.00', 'status' => RoomStatus::AVAILABLE, 'beds' => 0],
                ['room_no' => 'PR-303', 'type' => 2, 'charge' => '3500.00', 'status' => RoomStatus::MAINTENANCE, 'beds' => 0],
                ['room_no' => 'ICU-401', 'type' => 3, 'charge' => '7500.00', 'status' => RoomStatus::AVAILABLE, 'beds' => 2],
            ];

            $rooms = collect($roomDefs)->map(function (array $def) use ($roomTypes): Room {
                $room = Room::query()->firstOrCreate(
                    ['room_no' => $def['room_no']],
                    [
                        'room_type_id' => $roomTypes[$def['type']]->id,
                        'daily_charge' => $def['charge'],
                        'status' => $def['status'],
                    ],
                );

                if ($def['beds'] > 0 && $room->beds()->count() === 0) {
                    for ($b = 1; $b <= $def['beds']; $b++) {
                        Bed::query()->create([
                            'room_id' => $room->id,
                            'bed_no' => 'B-'.$b,
                            'daily_charge' => $def['charge'],
                            'status' => $def['status'] === RoomStatus::OCCUPIED && $b === 1
                                ? BedStatus::OCCUPIED
                                : BedStatus::AVAILABLE,
                        ]);
                    }
                }

                return $room;
            });

            if (RoomBlock::query()->count() === 0) {
                /** @var Room $maintRoom */
                $maintRoom = $rooms->firstWhere('room_no', 'PR-303') ?? $rooms->last();
                RoomBlock::factory()->create([
                    'room_id' => $maintRoom->id,
                    'bed_id' => null,
                    'starts_at' => now()->addDays(1)->startOfDay(),
                    'ends_at' => now()->addDays(3)->endOfDay(),
                    'reason' => 'Scheduled AC and plumbing maintenance',
                ]);

                /** @var Room $wardRoom */
                $wardRoom = $rooms->firstWhere('room_no', 'W-101') ?? $rooms->firstOrFail();
                $wardBed = $wardRoom->beds()->orderByDesc('id')->first();
                RoomBlock::factory()->create([
                    'room_id' => $wardRoom->id,
                    'bed_id' => $wardBed?->id,
                    'starts_at' => now()->addDays(5)->startOfDay(),
                    'ends_at' => now()->addDays(6)->endOfDay(),
                    'reason' => 'Deep sanitization cycle',
                ]);
            }

            $roomBookings = RoomBooking::query()->get();
            if ($roomBookings->isEmpty()) {
                $bookingDefs = [
                    ['room' => 'W-102', 'bed' => 'B-1', 'offset' => -1, 'days' => 4, 'status' => RoomBookingStatus::CHECKED_IN],
                    ['room' => 'PR-301', 'bed' => null, 'offset' => -2, 'days' => 5, 'status' => RoomBookingStatus::CHECKED_IN],
                    ['room' => 'SP-201', 'bed' => 'B-1', 'offset' => 2, 'days' => 3, 'status' => RoomBookingStatus::RESERVED],
                    ['room' => 'ICU-401', 'bed' => 'B-1', 'offset' => 3, 'days' => 2, 'status' => RoomBookingStatus::RESERVED],
                    ['room' => 'PR-302', 'bed' => null, 'offset' => -7, 'days' => 3, 'status' => RoomBookingStatus::CHECKED_OUT],
                    ['room' => 'SP-202', 'bed' => 'B-2', 'offset' => 6, 'days' => 2, 'status' => RoomBookingStatus::CANCELLED],
                ];

                foreach ($bookingDefs as $bIdx => $bDef) {
                    /** @var Room $room */
                    $room = $rooms->firstWhere('room_no', $bDef['room']) ?? $rooms->firstOrFail();
                    $bed = $bDef['bed'] !== null ? $room->beds()->where('bed_no', $bDef['bed'])->first() : null;
                    $startsAt = now()->addDays($bDef['offset'])->startOfDay()->addHours(10);
                    $endsAt = $startsAt->copy()->addDays($bDef['days']);

                    $booking = RoomBooking::factory()->create([
                        'patient_id' => $patients[($bIdx + 3) % $patients->count()]->id,
                        'room_id' => $room->id,
                        'bed_id' => $bed?->id,
                        'doctor_id' => $doctors[$bIdx % $doctors->count()]->id,
                        'starts_at' => $startsAt,
                        'ends_at' => $endsAt,
                        'daily_charge' => $bed instanceof Bed ? $bed->daily_charge : $room->daily_charge,
                        'status' => $bDef['status'],
                        'checked_in_at' => in_array($bDef['status'], [RoomBookingStatus::CHECKED_IN, RoomBookingStatus::CHECKED_OUT], true)
                            ? $startsAt
                            : null,
                        'checked_out_at' => $bDef['status'] === RoomBookingStatus::CHECKED_OUT ? $endsAt : null,
                        'created_by' => $actors->random()->id,
                    ]);
                    $roomBookings->push($booking);
                }
            }

            // 9. Services, Bills, Bill Items, Payments & Refunds
            $serviceDefs = [
                ['name' => 'CBC Blood Panel', 'price' => '450.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Lipid Profile', 'price' => '950.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'HbA1c Test', 'price' => '850.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'ECG 12-Lead', 'price' => '500.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Chest X-Ray', 'price' => '700.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Ultrasound Whole Abdomen', 'price' => '1800.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Urine R/E', 'price' => '250.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Wound Dressing', 'price' => '350.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Nebulization Session', 'price' => '300.00', 'status' => ServiceStatus::ACTIVE],
                ['name' => 'Legacy Rapid Antigen', 'price' => '400.00', 'status' => ServiceStatus::INACTIVE],
            ];

            $services = collect($serviceDefs)->map(fn (array $srv): Service => Service::query()->firstOrCreate(
                ['name' => $srv['name']],
                ['price' => $srv['price'], 'status' => $srv['status']],
            ));
            $activeServices = $services->where('status', ServiceStatus::ACTIVE)->values();

            if (Bill::query()->count() === 0) {
                $billPlan = [
                    BillStatus::DRAFT,
                    BillStatus::ISSUED,
                    BillStatus::ISSUED,
                    BillStatus::PARTIAL,
                    BillStatus::PARTIAL,
                    BillStatus::PAID,
                    BillStatus::PAID,
                    BillStatus::PAID,
                    BillStatus::CANCELLED,
                ];

                $methods = PaymentMethod::cases();

                foreach ($billPlan as $bIdx => $billStatus) {
                    $patient = $patients[$bIdx % $patients->count()];
                    $actor = $actors->random();
                    $discount = $bIdx % 3 === 0 ? '100.00' : '0.00';

                    $bill = Bill::factory()->create([
                        'patient_id' => $patient->id,
                        'status' => $billStatus,
                        'issued_at' => now()->subDays(max(0, 8 - $bIdx)),
                        'discount' => $discount,
                        'created_by' => $actor->id,
                        'cancel_reason' => $billStatus === BillStatus::CANCELLED ? 'Duplicate invoice created in error.' : null,
                    ]);

                    $subtotal = 0.0;

                    $appt = $appointments->get($bIdx);
                    if ($appt instanceof Appointment && (float) ($appt->booked_fee ?? 0) > 0) {
                        $fee = (float) $appt->booked_fee;
                        BillItem::factory()->create([
                            'bill_id' => $bill->id,
                            'service_id' => null,
                            'appointment_id' => $appt->id,
                            'room_booking_id' => null,
                            'description' => 'Doctor consultation fee',
                            'quantity' => '1.000',
                            'unit_price' => number_format($fee, 2, '.', ''),
                        ]);
                        $subtotal += $fee;
                    }

                    foreach (range(0, 1) as $sOffset) {
                        /** @var Service $srv */
                        $srv = $activeServices[($bIdx + $sOffset) % $activeServices->count()];
                        $price = (float) $srv->price;
                        BillItem::factory()->create([
                            'bill_id' => $bill->id,
                            'service_id' => $srv->id,
                            'appointment_id' => null,
                            'room_booking_id' => null,
                            'description' => $srv->name,
                            'quantity' => '1.000',
                            'unit_price' => $srv->price,
                        ]);
                        $subtotal += $price;
                    }

                    // Only discharged (checked_out) bookings should be linked to a discharge bill.

                    $netTotal = max(0.0, $subtotal - (float) $discount);

                    if ($billStatus === BillStatus::PARTIAL && $netTotal > 100) {
                        $partialAmount = round($netTotal * 0.5, 2);
                        Payment::factory()->create([
                            'bill_id' => $bill->id,
                            'amount' => number_format($partialAmount, 2, '.', ''),
                            'method' => $methods[$bIdx % count($methods)],
                            'reference' => 'TXN-'.strtoupper(fake()->bothify('??####')),
                            'paid_at' => now()->subDays(max(0, 7 - $bIdx)),
                            'received_by' => $actor->id,
                        ]);
                    } elseif ($billStatus === BillStatus::PAID && $netTotal > 0) {
                        $payment = Payment::factory()->create([
                            'bill_id' => $bill->id,
                            'amount' => number_format($netTotal, 2, '.', ''),
                            'method' => $methods[$bIdx % count($methods)],
                            'reference' => 'TXN-'.strtoupper(fake()->bothify('??####')),
                            'paid_at' => now()->subDays(max(0, 7 - $bIdx)),
                            'received_by' => $actor->id,
                        ]);

                        if ($bIdx === 5 && $netTotal > 200) {
                            Refund::factory()->create([
                                'payment_id' => $payment->id,
                                'amount' => '150.00',
                                'reason' => 'Overcharge adjustment on diagnostic panel.',
                                'reference' => 'RFD-'.strtoupper(fake()->bothify('??####')),
                                'refunded_at' => now()->subHours(12),
                                'processed_by' => $actor->id,
                            ]);

                            $bill->update(['status' => BillStatus::PARTIAL]);
                        }
                    }
                }

                // Create a matching paid discharge bill for the checked-out demo room booking
                $dischargedBooking = $roomBookings->firstWhere('status', RoomBookingStatus::CHECKED_OUT);
                if ($dischargedBooking instanceof RoomBooking) {
                    $actor = $actors->random();
                    $days = 3;
                    $stayTotal = round($days * (float) $dischargedBooking->daily_charge, 2);

                    $dischargeBill = Bill::factory()->create([
                        'patient_id' => $dischargedBooking->patient_id,
                        'status' => BillStatus::PAID,
                        'issued_at' => $dischargedBooking->checked_out_at ?? now()->subDays(4),
                        'discount' => '0.00',
                        'created_by' => $actor->id,
                        'cancel_reason' => null,
                    ]);

                    BillItem::factory()->create([
                        'bill_id' => $dischargeBill->id,
                        'service_id' => null,
                        'appointment_id' => null,
                        'room_booking_id' => $dischargedBooking->id,
                        'description' => 'Inpatient room stay ('.$days.' days)',
                        'quantity' => number_format($days, 3, '.', ''),
                        'unit_price' => $dischargedBooking->daily_charge,
                    ]);

                    Payment::factory()->create([
                        'bill_id' => $dischargeBill->id,
                        'amount' => number_format($stayTotal, 2, '.', ''),
                        'method' => PaymentMethod::CARD,
                        'reference' => 'TXN-'.strtoupper(fake()->bothify('??####')),
                        'paid_at' => $dischargedBooking->checked_out_at ?? now()->subDays(4),
                        'received_by' => $actor->id,
                    ]);
                }
            }

            // 10. Clinic Settings
            if (ClinicSetting::query()->count() === 0) {
                ClinicSetting::query()->create([
                    'clinic_name' => 'LabClinic Diagnostic & Medical Center',
                    'address' => '42 Green Road, Dhanmondi, Dhaka 1205',
                    'phone' => '+880 2-9614500',
                    'ambulance_phone' => '+880 1711-000999',
                    'latitude' => 23.7464660,
                    'longitude' => 90.3760150,
                    'prescription_header' => '24/7 Emergency & Diagnostic Support · ISO 15189 Accredited Laboratory',
                    'receipt_header' => 'Thank you for choosing LabClinic. Please keep this receipt for report collection.',
                    'visit_reminder_minutes' => 120,
                    'followup_reminder_minutes' => 1440,
                ]);
            }

            // 11. Medication Schedules & Medication Times
            $prescriptionItems = PrescriptionItem::query()->orderBy('id')->get();
            $medicationTimes = collect();

            if (MedicationSchedule::query()->count() === 0 && $prescriptionItems->isNotEmpty()) {
                $scheduleStatuses = [
                    MedicationScheduleStatus::ACTIVE,
                    MedicationScheduleStatus::ACTIVE,
                    MedicationScheduleStatus::ACTIVE,
                    MedicationScheduleStatus::PAUSED,
                    MedicationScheduleStatus::COMPLETED,
                    MedicationScheduleStatus::CANCELLED,
                ];

                $timePresets = [
                    ['08:00:00', '20:00:00'],
                    ['08:00:00', '14:00:00', '21:00:00'],
                    ['22:00:00'],
                ];

                foreach ($prescriptionItems->take(8) as $mIdx => $rxItem) {
                    $status = $scheduleStatuses[$mIdx % count($scheduleStatuses)];
                    $schedule = MedicationSchedule::query()->create([
                        'prescription_item_id' => $rxItem->id,
                        'start_date' => now()->subDays(2)->toDateString(),
                        'end_date' => now()->addDays(7 + $mIdx)->toDateString(),
                        'status' => $status,
                        'created_by' => $actors->random()->id,
                    ]);

                    foreach ($timePresets[$mIdx % count($timePresets)] as $tTime) {
                        $medicationTimes->push(MedicationTime::query()->create([
                            'medication_schedule_id' => $schedule->id,
                            'taking_time' => $tTime,
                        ]));
                    }
                }
            } else {
                $medicationTimes = MedicationTime::query()->get();
            }

            // 12. Reminders & SMS Attempts
            if (Reminder::query()->count() === 0 && $patients->isNotEmpty()) {
                $followUps = FollowUp::query()->orderBy('id')->get();

                // Appointment visit reminders
                foreach ($appointments->take(4) as $rIdx => $appt) {
                    $status = match ($rIdx) {
                        0 => ReminderStatus::SENT,
                        1 => ReminderStatus::SENT,
                        2 => ReminderStatus::PENDING,
                        default => ReminderStatus::FAILED,
                    };

                    $reminder = Reminder::query()->create([
                        'patient_id' => $appt->patient_id,
                        'appointment_id' => $appt->id,
                        'follow_up_id' => null,
                        'medication_time_id' => null,
                        'kind' => ReminderKind::APPOINTMENT_VISIT,
                        'send_at' => $status === ReminderStatus::PENDING ? now()->addHours(2) : now()->subHours(3),
                        'status' => $status,
                        'dedupe_key' => "demo:visit:{$appt->id}",
                    ]);

                    if (in_array($status, [ReminderStatus::SENT, ReminderStatus::FAILED], true)) {
                        SmsAttempt::query()->create([
                            'reminder_id' => $reminder->id,
                            'recipient' => $appt->patient->phone,
                            'provider_reference' => $status === ReminderStatus::SENT ? 'SMS-'.strtoupper(Str::random(8)) : null,
                            'status' => $status === ReminderStatus::SENT ? SmsAttemptStatus::DELIVERED : SmsAttemptStatus::FAILED,
                            'attempted_at' => now()->subHours(3),
                            'error_message' => $status === ReminderStatus::FAILED ? 'Carrier temporary timeout (simulated).' : null,
                        ]);
                    }
                }

                // Follow-up reminders
                foreach ($followUps->take(3) as $fIdx => $fu) {
                    $fu->loadMissing('consultation.appointment');
                    $patientId = $fu->consultation->appointment->patient_id;
                    $status = $fIdx === 0 ? ReminderStatus::SENT : ReminderStatus::PENDING;

                    $reminder = Reminder::query()->create([
                        'patient_id' => $patientId,
                        'appointment_id' => $fu->consultation->appointment_id,
                        'follow_up_id' => $fu->id,
                        'medication_time_id' => null,
                        'kind' => ReminderKind::FOLLOW_UP,
                        'send_at' => $status === ReminderStatus::PENDING ? now()->addDay() : now()->subDay(),
                        'status' => $status,
                        'dedupe_key' => "demo:followup:{$fu->id}",
                    ]);

                    if ($status === ReminderStatus::SENT) {
                        SmsAttempt::query()->create([
                            'reminder_id' => $reminder->id,
                            'recipient' => $fu->consultation->appointment->patient->phone,
                            'provider_reference' => 'SMS-'.strtoupper(Str::random(8)),
                            'status' => SmsAttemptStatus::SENT,
                            'attempted_at' => now()->subDay(),
                            'error_message' => null,
                        ]);
                    }
                }

                // Medication reminders
                foreach ($medicationTimes->take(4) as $mtIdx => $medTime) {
                    $medTime->loadMissing('schedule.prescriptionItem.prescription.consultation.appointment.patient');
                    $appt = $medTime->schedule->prescriptionItem->prescription->consultation->appointment;
                    $status = match ($mtIdx) {
                        0 => ReminderStatus::SENT,
                        1 => ReminderStatus::SKIPPED,
                        default => ReminderStatus::PENDING,
                    };

                    $reminder = Reminder::query()->create([
                        'patient_id' => $appt->patient_id,
                        'appointment_id' => $appt->id,
                        'follow_up_id' => null,
                        'medication_time_id' => $medTime->id,
                        'kind' => ReminderKind::MEDICATION,
                        'send_at' => $status === ReminderStatus::PENDING ? now()->addMinutes(45) : now()->subHours(2),
                        'status' => $status,
                        'dedupe_key' => "demo:med:{$medTime->id}",
                    ]);

                    if ($status === ReminderStatus::SENT) {
                        SmsAttempt::query()->create([
                            'reminder_id' => $reminder->id,
                            'recipient' => $appt->patient->phone,
                            'provider_reference' => 'SMS-'.strtoupper(Str::random(8)),
                            'status' => SmsAttemptStatus::DELIVERED,
                            'attempted_at' => now()->subHours(2),
                            'error_message' => null,
                        ]);
                    }
                }
            }

            // 13. QR Codes (Patient cards + Prescription verification)
            if (QrCode::query()->count() === 0 && $patients->isNotEmpty()) {
                $prescriptions = Prescription::query()->with('consultation.appointment')->orderBy('id')->get();

                foreach ($prescriptions->take(3) as $qIdx => $rx) {
                    QrCode::query()->create([
                        'patient_id' => $rx->consultation->appointment->patient_id,
                        'prescription_id' => $rx->id,
                        'token_hash' => hash('sha256', "demo-rx-token-{$rx->id}"),
                        'expires_at' => now()->addDays(180),
                        'revoked_at' => $qIdx === 2 ? now()->subHours(4) : null,
                    ]);
                }

                foreach ($patients->take(3) as $pIdx => $patient) {
                    QrCode::query()->create([
                        'patient_id' => $patient->id,
                        'prescription_id' => null,
                        'token_hash' => hash('sha256', "demo-patient-token-{$patient->id}"),
                        'expires_at' => $pIdx === 2 ? now()->subDays(5) : now()->addYear(),
                        'revoked_at' => null,
                    ]);
                }
            }

            // 14. Patient Feedback, Doctor Reviews & Complaints
            if (Feedback::query()->count() === 0 && $patients->isNotEmpty()) {
                $comments = [
                    'Very clean diagnostic facility and helpful reception team.',
                    'Report turnaround was fast and doctor explained everything clearly.',
                    'Waiting area was comfortable, slight delay at pharmacy counter.',
                    'Excellent nursing care during overnight observation.',
                    'Easy online appointment confirmation and clear SMS reminders.',
                ];

                foreach ($patients->take(5) as $fIdx => $patient) {
                    $reviewed = $fIdx < 3;
                    Feedback::query()->create([
                        'patient_id' => $patient->id,
                        'rating' => $fIdx === 2 ? 4 : 5,
                        'comment' => $comments[$fIdx],
                        'reviewed_at' => $reviewed ? now()->subHours(6 - $fIdx) : null,
                        'reviewed_by' => $reviewed ? $actors->random()->id : null,
                    ]);
                }
            }

            $completedAppts = $appointments->where('status', AppointmentStatus::COMPLETED)->values();

            if (DoctorReview::query()->count() === 0 && $completedAppts->isNotEmpty()) {
                $reviewStatuses = [
                    DoctorReviewStatus::PUBLISHED,
                    DoctorReviewStatus::PUBLISHED,
                    DoctorReviewStatus::PENDING,
                    DoctorReviewStatus::HIDDEN,
                ];

                foreach ($completedAppts->take(4) as $rIdx => $appt) {
                    DoctorReview::query()->create([
                        'appointment_id' => $appt->id,
                        'rating' => $rIdx === 3 ? 3 : 5,
                        'comment' => fake()->randomElement([
                            'Attentive, patient, and thorough clinical assessment.',
                            'Clear explanation of test findings and medication plan.',
                            'Respectful consultation with minimal waiting time.',
                            'Brief visit, would have appreciated more dietary guidance.',
                        ]),
                        'status' => $reviewStatuses[$rIdx % count($reviewStatuses)],
                    ]);
                }
            }

            if (Complaint::query()->count() === 0 && $appointments->isNotEmpty()) {
                $complaintDefs = [
                    [
                        'message' => 'Waiting time exceeded 40 minutes past scheduled slot.',
                        'status' => ComplaintStatus::RESOLVED,
                        'response' => 'Apologized to patient and adjusted morning slot buffer.',
                        'resolved' => true,
                    ],
                    [
                        'message' => 'Billing receipt copy was missing lab specimen reference.',
                        'status' => ComplaintStatus::IN_PROGRESS,
                        'response' => 'Coordinating with billing desk to reissue itemized receipt.',
                        'resolved' => false,
                    ],
                    [
                        'message' => 'SMS reminder arrived twice for the rescheduled visit.',
                        'status' => ComplaintStatus::OPEN,
                        'response' => null,
                        'resolved' => false,
                    ],
                ];

                foreach ($complaintDefs as $cIdx => $cDef) {
                    /** @var Appointment $appt */
                    $appt = $appointments[$cIdx % $appointments->count()];
                    Complaint::query()->create([
                        'appointment_id' => $appt->id,
                        'message' => $cDef['message'],
                        'status' => $cDef['status'],
                        'response' => $cDef['response'],
                        'handled_by' => $cDef['status'] === ComplaintStatus::OPEN ? null : $actors->random()->id,
                        'resolved_at' => $cDef['resolved'] ? now()->subHours(8) : null,
                    ]);
                }
            }
        });
    }
}
