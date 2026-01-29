<?php

namespace App\Http\Controllers\Api;

use App\Models\Company;
use Illuminate\Http\Request;

class CompanyController extends ApiController
{
    public function index()
    {
        $user = request()->user();

        if (! $user) {
            return $this->respond('error', 'Unauthorized.', null, 401);
        }

        if ($user->role === 'company') {
            $companies = Company::query()
                ->where('user_id', $user->id)
                ->latest()
                ->paginate(15);

            return $this->respond('success', 'Companies retrieved successfully.', $companies);
        }

        $companies = Company::query()->latest()->paginate(15);

        return $this->respond('success', 'Companies retrieved successfully.', $companies);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if (! $user) {
            return $this->respond('error', 'Unauthorized.', null, 401);
        }

        $validated = $request->validate([
            'user_id' => ['nullable', 'exists:users,id'],
            'name' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);

        if ($user->role === 'company') {
            $validated['user_id'] = $user->id;
        }

        $company = Company::create($validated);

        return $this->respond('success', 'Company created successfully.', $company, 201);
    }

    public function show(Company $company)
    {
        $user = request()->user();
        if (! $user) {
            return $this->respond('error', 'Unauthorized.', null, 401);
        }

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        return $this->respond('success', 'Company retrieved successfully.', $company);
    }

    public function update(Request $request, Company $company)
    {
        $user = $request->user();
        if (! $user) {
            return $this->respond('error', 'Unauthorized.', null, 401);
        }

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);

        $company->update($validated);

        return $this->respond('success', 'Company updated successfully.', $company);
    }

    public function destroy(Company $company)
    {
        $user = request()->user();
        if (! $user) {
            return $this->respond('error', 'Unauthorized.', null, 401);
        }

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            return $this->respond('error', 'Forbidden.', null, 403);
        }

        $company->delete();

        return $this->respond('success', 'Company deleted successfully.');
    }
}