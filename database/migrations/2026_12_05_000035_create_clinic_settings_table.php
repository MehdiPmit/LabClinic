<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clinic_settings', function (Blueprint $table) {
            $table->id();
            $table->string('clinic_name');
            $table->text('address');
            $table->string('phone');
            $table->string('ambulance_phone');
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->text('prescription_header')->nullable();
            $table->text('receipt_header')->nullable();
            $table->unsignedBigInteger('visit_reminder_minutes')->default(120);
            $table->unsignedBigInteger('followup_reminder_minutes')->default(1440);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clinic_settings');
    }
};
