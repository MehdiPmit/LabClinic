<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('beds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->restrictOnDelete();
            $table->string('bed_no');
            $table->decimal('daily_charge', 14, 2);
            $table->string('status')->index();
            $table->timestamps();

            $table->unique(['room_id', 'bed_no']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('beds');
    }
};
