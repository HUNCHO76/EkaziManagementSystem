<?php

namespace App\Http\Controllers\Api;

use App\Models\Company;
use App\Models\JobApplication;
use App\Models\JobPosting;

class AdminController extends ApiController
{
    public function summary()
    {
        $totalCompanies = Company::query()->count();
        $totalJobs = JobPosting::query()->count();
        $activeJobs = JobPosting::query()->where('is_active', true)->count();
        $inactiveJobs = JobPosting::query()->where('is_active', false)->count();
        $totalApplications = JobApplication::query()->count();

        return $this->respond('success', 'Admin summary retrieved successfully.', [
            'companies' => $totalCompanies,
            'jobs' => $totalJobs,
            'active_jobs' => $activeJobs,
            'inactive_jobs' => $inactiveJobs,
            'applications' => $totalApplications,
        ]);
    }
}