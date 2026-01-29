<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Seeder;

class CompanySeeder extends Seeder
{
    public function run(): void
    {
        $owner = User::query()->first();

        Company::query()->delete();

        Company::create([
            'user_id' => $owner?->id,
            'name' => 'eKazi Technologies',
            'location' => 'Dar es Salaam',
            'description' => 'A fast-growing technology company focused on digital talent and job matching.',
            'contact_email' => 'hr@ekazi.co.tz',
            'contact_phone' => '+255 700 000 001',
            'website' => 'https://ekazi.co.tz',
        ]);

        Company::create([
            'user_id' => $owner?->id,
            'name' => 'Mwanzo Logistics',
            'location' => 'Dodoma',
            'description' => 'Regional logistics firm specializing in supply chain optimization.',
            'contact_email' => 'jobs@mwanzo.co.tz',
            'contact_phone' => '+255 700 000 002',
            'website' => 'https://mwanzo.co.tz',
        ]);

        Company::create([
            'user_id' => $owner?->id,
            'name' => 'Kijani Farms',
            'location' => 'Arusha',
            'description' => 'Agri-business focused on sustainable farming and export partnerships.',
            'contact_email' => 'careers@kijanifarms.co.tz',
            'contact_phone' => '+255 700 000 003',
            'website' => 'https://kijanifarms.co.tz',
        ]);
    }
}