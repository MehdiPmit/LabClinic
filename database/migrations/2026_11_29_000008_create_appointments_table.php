<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->restrictOnDelete();
            $table->foreignId('doctor_id')->constrained('doctors')->restrictOnDelete();
            $table->foreignId('slot_id')->nullable()->constrained('doctor_slots')->restrictOnDelete();
            $table->foreignId('active_slot_id')->nullable()->unique()->constrained('doctor_slots')->restrictOnDelete();
            $table->string('status')->index();
            $table->dateTime('requested_at')->index();
            $table->decimal('booked_fee', 14, 2)->nullable();
            $table->dateTime('checked_in_at')->nullable();
            $table->unsignedBigInteger('queue_no')->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index(['doctor_id', 'requested_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
