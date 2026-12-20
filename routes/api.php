<?php

use App\Http\Controllers\Api\CrmController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('services', [PublicController::class, 'services'])->middleware('throttle:60,1');

    Route::middleware('throttle:10,1')->group(function () {
        Route::post('bookings', [PublicController::class, 'storeBooking']);
        Route::post('messages', [PublicController::class, 'storeMessage']);
    });

    Route::prefix('crm')->middleware(['throttle:60,1', 'crm'])->controller(CrmController::class)->group(function () {
        Route::get('bookings', 'bookings');
        Route::get('bookings/{booking}', 'booking');
        Route::patch('bookings/{booking}', 'updateBooking');
        Route::get('customers', 'customers');
        Route::get('messages', 'messages');
    });
});
