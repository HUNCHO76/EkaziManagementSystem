<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\JobPosting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class JobPostingSeeder extends Seeder
{
    public function run(): void
    {
        JobPosting::query()->delete();

        $roles = [
            'Frontend Developer',
            'Backend Developer',
            'Product Designer',
            'Operations Coordinator',
            'Data Analyst',
        ];

        $counter = 0;
        Company::query()->get()->each(function (Company $company) use ($roles, &$counter) {
            foreach ($roles as $index => $title) {
                JobPosting::create([
                    'company_id' => $company->id,
                    'title' => $title,
                    'location' => $company->location,
                    'description' => fake()->paragraphs(3, true),
                    'salary_range' => 'TZS 1,500,000 - 3,500,000',
                    'is_active' => true,
                    'expires_at' => Carbon::now()->addDays(30 + ($index * 5)),
                    'created_at' => Carbon::now()->subDays($counter),
                    'updated_at' => Carbon::now()->subDays($counter),
                ]);
                $counter++;
            }
        });
    }
}