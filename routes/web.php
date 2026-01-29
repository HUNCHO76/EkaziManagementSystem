<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function (\Illuminate\Http\Request $request) {
    $user = $request->user();

    if ($user?->role === 'admin') {
        return redirect()->route('admin.dashboard');
    }

    if ($user?->role === 'company') {
        return redirect()->route('companies.index');
    }

    if ($user?->role === 'applicant') {
        return redirect()->route('jobs.index');
    }

    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/jobs', function () {
    return Inertia::render('Jobs/Index');
})->middleware(['auth', 'role:applicant,admin'])->name('jobs.index');

Route::get('/jobs/create', function (\Illuminate\Http\Request $request) {
    // Get companies for the company user
    $companies = [];
    if ($request->user()->role === 'company') {
        $companies = \App\Models\Company::where('user_id', $request->user()->id)->get();
    } else if ($request->user()->role === 'admin') {
        $companies = \App\Models\Company::all();
    }

    return Inertia::render('Jobs/Create', [
        'companies' => $companies,
    ]);
})->middleware('role:company,admin')->name('jobs.create');

Route::get('/jobs/{job}', function (string $job) {
    return Inertia::render('Jobs/Show', [
        'jobId' => (int) $job,
    ]);
})->middleware(['auth', 'role:applicant,company,admin'])->name('jobs.show');

Route::middleware('auth')->group(function () {
    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/', function () {
            return Inertia::render('Admin/Dashboard');
        })->name('dashboard');

        Route::get('/companies', function () {
            return Inertia::render('Admin/Companies');
        })->name('companies');

        Route::get('/jobs', function () {
            return Inertia::render('Admin/Jobs');
        })->name('jobs');

        Route::get('/applications', function () {
            return Inertia::render('Admin/Applications');
        })->name('applications');
    });

    Route::get('/companies', function (\Illuminate\Http\Request $request) {
        return Inertia::render('Companies/Dashboard', [
            'userRole' => $request->user()->role,
        ]);
    })->middleware('role:company,admin')->name('companies.index');

    Route::get('/companies/create', function () {
        return Inertia::render('Companies/Create');
    })->middleware('role:company,admin')->name('companies.create');

    Route::post('/companies', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);

        if ($request->user()->role === 'company') {
            $validated['user_id'] = $request->user()->id;
        }

        \App\Models\Company::create($validated);

        return redirect()->route('companies.index')->with('success', 'Company created successfully.');
    })->middleware('role:company,admin')->name('companies.store');

    Route::put('/companies/{company}', function (\Illuminate\Http\Request $request, \App\Models\Company $company) {
        $user = $request->user();

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            abort(403, 'Forbidden');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'url', 'max:255'],
        ]);

        $company->update($validated);

        return back()->with('success', 'Company updated successfully.');
    })->middleware('role:company,admin')->name('companies.update');

    Route::delete('/companies/{company}', function (\Illuminate\Http\Request $request, \App\Models\Company $company) {
        $user = $request->user();

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            abort(403, 'Forbidden');
        }

        $company->delete();

        return redirect()->route('companies.index')->with('success', 'Company deleted successfully.');
    })->middleware('role:company,admin')->name('companies.destroy');

    Route::get('/companies/{company}', function (string $company) {
        return Inertia::render('Companies/Show', [
            'companyId' => (int) $company,
        ]);
    })->middleware('role:company,admin')->name('companies.show');

    Route::get('/jobs/{job}/applications', function (string $job) {
        return Inertia::render('JobApplications/Index', [
            'jobId' => (int) $job,
        ]);
    })->middleware('role:company,admin')->name('jobs.applications');

    Route::post('/jobs', function (\Illuminate\Http\Request $request) {
        $validated = $request->validate([
            'company_id' => ['required', 'exists:companies,id'],
            'title' => ['required', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'salary_range' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
            'expires_at' => ['nullable', 'date'],
        ]);

        $company = \App\Models\Company::findOrFail($validated['company_id']);
        $user = $request->user();

        if ($user->role === 'company' && $company->user_id !== $user->id) {
            abort(403, 'Forbidden');
        }

        \App\Models\JobPosting::create($validated);

        return redirect()->route('companies.index')->with('success', 'Job posted successfully.');
    })->middleware('role:company,admin')->name('jobs.store');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
