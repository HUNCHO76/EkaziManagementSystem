<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\JobApplicationController;
use App\Http\Controllers\Api\JobPostingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->middleware(['web', 'auth:web'])->group(function () {
    Route::apiResource('companies', CompanyController::class);

    Route::get('jobs', [JobPostingController::class, 'index']);
    Route::apiResource('jobs', JobPostingController::class)->except(['index']);

    Route::get('companies/{company}/jobs', [JobPostingController::class, 'companyIndex']);
    Route::post('companies/{company}/jobs', [JobPostingController::class, 'storeForCompany']);

    Route::get('jobs/{jobPosting}/applications', [JobApplicationController::class, 'index']);
    Route::post('jobs/{jobPosting}/applications', [JobApplicationController::class, 'store']);
    Route::get('applications/{jobApplication}', [JobApplicationController::class, 'show']);
    Route::delete('applications/{jobApplication}', [JobApplicationController::class, 'destroy']);

    Route::prefix('admin')->group(function () {
        Route::get('summary', [AdminController::class, 'summary']);
        Route::get('jobs', [JobPostingController::class, 'adminIndex']);
        Route::get('applications', [JobApplicationController::class, 'adminIndex']);
    });
});