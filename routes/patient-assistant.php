<?php

use App\Http\Controllers\Assistant\PatientAssistantController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('patient-assistant', [PatientAssistantController::class, 'index'])
        ->name('patient-assistant.index');

    Route::post('patient-assistant', [PatientAssistantController::class, 'store'])
        ->name('patient-assistant.store');

    Route::prefix('admin/patient-assistant')->name('admin.patient-assistant.')->group(function () {
        Route::get('/', [PatientAssistantController::class, 'adminIndex'])
            ->middleware('can:patient-assistant.view.all')
            ->name('index');

        Route::get('{conversation}', [PatientAssistantController::class, 'show'])
            ->middleware('can:patient-assistant.view.all')
            ->name('show');
    });
});
