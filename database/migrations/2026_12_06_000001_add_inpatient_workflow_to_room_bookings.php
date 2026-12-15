<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('room_bookings', function (Blueprint $table): void {
            $table->foreignId('doctor_id')
                ->nullable()
                ->after('bed_id')
                ->constrained('doctors')
                ->nullOnDelete();
        });

        Schema::table('patient_reports', function (Blueprint $table): void {
            $table->foreignId('room_booking_id')
                ->nullable()
                ->after('consultation_id')
                ->constrained('room_bookings')
                ->nullOnDelete();
        });

        Schema::create('room_booking_medications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('room_booking_id')->constrained('room_bookings')->cascadeOnDelete();
            $table->foreignId('medicine_id')->nullable()->constrained('medicines')->nullOnDelete();
            $table->string('medicine_name');
            $table->string('dose')->nullable();
            $table->string('frequency')->nullable();
            $table->decimal('quantity', 10, 2)->default(1);
            $table->decimal('unit_price', 14, 2)->default(0);
            $table->text('instructions')->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_booking_medications');

        Schema::table('patient_reports', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('room_booking_id');
        });

        Schema::table('room_bookings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('doctor_id');
        });
    }
};
