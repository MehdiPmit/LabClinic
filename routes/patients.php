<?php

use App\Http\Controllers\Patient\PatientController;
use App\Http\Controllers\Patient\PatientMatchReviewController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('patients')->name('patients.')->group(function () {
    Route::get('/', [PatientController::class, 'index'])->name('index');
    Route::post('/', [PatientController::class, 'store'])->name('store');
    Route::patch('{patient}', [PatientController::class, 'update'])->name('update');
    Route::delete('{patient}', [PatientController::class, 'destroy'])->name('destroy');
});

Route::middleware(['auth', 'verified'])->prefix('patient-match-reviews')->name('patient-match-reviews.')->group(function () {
    Route::get('/', [PatientMatchReviewController::class, 'index'])->name('index');
    Route::post('/', [PatientMatchReviewController::class, 'store'])->name('store');
    Route::patch('{patientMatchReview}', [PatientMatchReviewController::class, 'update'])->name('update');
    Route::delete('{patientMatchReview}', [PatientMatchReviewController::class, 'destroy'])->name('destroy');
});
