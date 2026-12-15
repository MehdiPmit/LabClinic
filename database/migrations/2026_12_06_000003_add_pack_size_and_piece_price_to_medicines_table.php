<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('medicines', function (Blueprint $table): void {
            $table->unsignedInteger('pack_size')->default(1)->after('mrp_price');
            $table->decimal('piece_price', 14, 2)->default(0)->after('pack_size');
        });
    }

    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table): void {
            $table->dropColumn(['pack_size', 'piece_price']);
        });
    }
};
