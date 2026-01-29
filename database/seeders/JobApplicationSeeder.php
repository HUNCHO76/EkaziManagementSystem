<?php

namespace Database\Seeders;

use App\Models\JobApplication;
use App\Models\JobPosting;
use Illuminate\Database\Seeder;

class JobApplicationSeeder extends Seeder
{
    public function run(): void
    {
        JobApplication::query()->delete();

        JobPosting::query()->get()->each(function (JobPosting $jobPosting) {
            $applicationsCount = rand(2, 5);

            for ($i = 0; $i < $applicationsCount; $i++) {
                JobApplication::create([
                    'job_posting_id' => $jobPosting->id,
                    'full_name' => fake()->name(),
                    'email' => fake()->unique()->safeEmail(),
                    'cv_link' => 'https://example.com/cv/' . fake()->uuid() . '.pdf',
                    'cover_letter' => fake()->optional()->paragraphs(2, true),
                ]);
            }
        });
    }
}