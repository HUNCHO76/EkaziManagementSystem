<?php

namespace App\Http\Controllers\Api;

use App\Models\JobApplication;
use App\Models\JobPosting;
use Illuminate\Http\Request;

class JobApplicationController extends ApiController
{
    public function index(JobPosting $jobPosting)
    {
        $user = request()->user();
        if ($user && $user->role === 'company') {
            $companyId = $jobPosting->company()->value('user_id');
            if ($companyId !== $user->id) {
                return $this->respond('error', 'Forbidden.', null, 403);
            }
        }

        $applications = $jobPosting->applications()->latest()->paginate(15);

        return $this->respond('success', 'Job applications retrieved successfully.', $applications);
    }

    public function adminIndex()
    {
        $user = request()->user();
        if (! $user || $user->role !== 'admin') {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $applications = JobApplication::query()
            ->with(['jobPosting.company'])
            ->latest()
            ->paginate(15);

        return $this->respond('success', 'All job applications retrieved successfully.', $applications);
    }

    public function store(Request $request, JobPosting $jobPosting)
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'cv_link' => ['required', 'url', 'max:255'],
            'cover_letter' => ['nullable', 'string'],
        ]);

        $application = $jobPosting->applications()->create($validated);

        return $this->respond('success', 'Job application submitted successfully.', $application, 201);
    }

    public function show(JobApplication $jobApplication)
    {
        return $this->respond('success', 'Job application retrieved successfully.', $jobApplication);
    }

    public function destroy(JobApplication $jobApplication)
    {
        $jobApplication->delete();

        return $this->respond('success', 'Job application deleted successfully.');
    }
}