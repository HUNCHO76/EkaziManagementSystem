<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'role' => 'company',
                'password' => bcrypt('password'),
            ]
        );

        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'role' => 'admin',
                'password' => bcrypt('password'),
            ]
        );

        User::firstOrCreate(
            ['email' => 'applicant@example.com'],
            [
                'name' => 'Sample Applicant',
                'role' => 'applicant',
                'password' => bcrypt('password'),
            ]
        );

        User::firstOrCreate(
            ['email' => 'company@example.com'],
            [
                'name' => 'Sample Company User',
                'role' => 'company',
                'password' => bcrypt('password'),
            ]
        );

        User::factory()->count(5)->create([
            'role' => 'applicant',
        ]);

        $this->call([
            CompanySeeder::class,
            JobPostingSeeder::class,
            JobApplicationSeeder::class,
        ]);
    }
}
