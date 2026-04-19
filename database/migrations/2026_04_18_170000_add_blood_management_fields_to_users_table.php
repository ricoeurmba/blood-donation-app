<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('donneur')->after('password');
            $table->string('blood_type', 3)->nullable()->after('role');
            $table->string('phone', 30)->nullable()->after('blood_type');
            $table->string('city')->nullable()->after('phone');
            $table->timestamp('last_donation_at')->nullable()->after('city');
            $table->boolean('is_available')->default(true)->after('last_donation_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'blood_type',
                'phone',
                'city',
                'last_donation_at',
                'is_available',
            ]);
        });
    }
};
