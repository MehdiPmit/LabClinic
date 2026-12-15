<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medication_times', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medication_schedule_id')->constrained('medication_schedules')->cascadeOnDelete();
            $table->time('taking_time');
            $table->timestamps();

            $table->unique(['medication_schedule_id', 'taking_time']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medication_times');
    }
};
