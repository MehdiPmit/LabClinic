<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prescription_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_id')->constrained('prescriptions')->restrictOnDelete();
            $table->foreignId('medicine_id')->nullable()->constrained('medicines')->restrictOnDelete();
            $table->string('medicine_name');
            $table->string('dose');
            $table->string('frequency');
            $table->string('duration');
            $table->text('instructions')->nullable();
            $table->string('information_url')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prescription_items');
    }
};
