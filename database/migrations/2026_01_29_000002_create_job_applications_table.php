<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_posting_id')->constrained()->cascadeOnDelete();
            $table->string('full_name');
            $table->string('email');
            $table->string('cv_link');
            $table->text('cover_letter')->nullable();
            $table->timestamps();

            $table->index(['email', 'job_posting_id']);

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_applications');
    }
};