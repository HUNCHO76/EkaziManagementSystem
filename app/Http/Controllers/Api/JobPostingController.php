<?php

namespace App\Http\Controllers\Api;

use App\Models\Company;
use App\Models\JobPosting;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class JobPostingController extends ApiController
{
    public function index(Request $request)
    {
        $query = JobPosting::query()
            ->with('company')
            ->where('is_active', true)
            ->where(function ($builder) {
                $builder->whereNull('expires_at')
                    ->orWhere('expires_at', '>', Carbon::now());
            });

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->string('title') . '%');
        }

        if ($request->filled('location')) {
            $query->where('location', 'like', '%' . $request->string('location') . '%');
        }

        if ($request->filled('company')) {
            $companyTerm = $request->string('company');
            $query->whereHas('company', function ($companyQuery) use ($companyTerm) {
                $companyQuery->where('name', 'like', '%' . $companyTerm . '%');
            });
        }

        $jobs = $query->latest()->paginate(15);

        return $this->respond('success', 'Job postings retrieved successfully.', $jobs);
    }

    public function companyIndex(Company $company)
    {
        $user = request()->user();
        if ($user && $user->role === 'company' && $company->user_id !== $user->id) {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $jobs = $company->jobPostings()->latest()->paginate(15);

        return $this->respond('success', 'Company job postings retrieved successfully.', $jobs);
    }

    public function adminIndex(Request $request)
    {
        $query = JobPosting::query()->with('company');

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->string('title') . '%');
        }

        if ($request->filled('location')) {
            $query->where('location', 'like', '%' . $request->string('location') . '%');
        }

        if ($request->filled('company')) {
            $companyTerm = $request->string('company');
            $query->whereHas('company', function ($companyQuery) use ($companyTerm) {
                $companyQuery->where('name', 'like', '%' . $companyTerm . '%');
            });
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->string('status') === 'active');
        }

        $jobs = $query->latest()->paginate(15);

        return $this->respond('success', 'All job postings retrieved successfully.', $jobs);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if ($user && $user->role === 'company') {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $validated = $request->validate([
            'company_id' => ['required', 'exists:companies,id'],
            'title' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'salary_range' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $jobPosting = JobPosting::create($validated);

        return $this->respond('success', 'Job posting created successfully.', $jobPosting, 201);
    }

    public function storeForCompany(Request $request, Company $company)
    {
        $user = $request->user();
        if ($user && $user->role === 'company' && $company->user_id !== $user->id) {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'salary_range' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $jobPosting = $company->jobPostings()->create($validated);

        return $this->respond('success', 'Job posting created successfully.', $jobPosting, 201);
    }

    public function show(JobPosting $jobPosting)
    {
        $jobPosting->load('company');

        return $this->respond('success', 'Job posting retrieved successfully.', $jobPosting);
    }

    public function update(Request $request, JobPosting $jobPosting)
    {
        $user = $request->user();
        if ($user && $user->role === 'company') {
            $companyId = $jobPosting->company()->value('user_id');
            if ($companyId !== $user->id) {
                return $this->respond('error', 'Forbidden.', null, 403);
            }
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'salary_range' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $jobPosting->update($validated);

        return $this->respond('success', 'Job posting updated successfully.', $jobPosting);
    }

    public function destroy(JobPosting $jobPosting)
    {
        $user = request()->user();
        if ($user && $user->role === 'company') {
            $companyId = $jobPosting->company()->value('user_id');
            if ($companyId !== $user->id) {
                return $this->respond('error', 'Forbidden.', null, 403);
            }
        }

        $jobPosting->delete();

        return $this->respond('success', 'Job posting deleted successfully.');
    }
}