<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('internship_applications', function (Blueprint $table) {
            if (! Schema::hasColumn('internship_applications', 'password_hash')) {
                $table->string('password_hash')->nullable()->after('email');
            }
            $table->unique('email', 'internship_applications_email_unique');
        });
    }

    public function down(): void
    {
        Schema::table('internship_applications', function (Blueprint $table) {
            $table->dropUnique('internship_applications_email_unique');
            if (Schema::hasColumn('internship_applications', 'password_hash')) {
                $table->dropColumn('password_hash');
            }
        });
    }
};

