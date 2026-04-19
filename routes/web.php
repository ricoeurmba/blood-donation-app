<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BloodRequestController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DonationOfferController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::post('blood-requests', [BloodRequestController::class, 'store'])->name('blood-requests.store');
    Route::patch('blood-requests/{bloodRequest}/status', [BloodRequestController::class, 'updateStatus'])->name('blood-requests.status');
    Route::post('donation-offers', [DonationOfferController::class, 'store'])->name('donation-offers.store');
    Route::patch('admin/requests/{bloodRequest}/status', [AdminController::class, 'updateRequestStatus'])->name('admin.requests.status');
    Route::patch('admin/offers/{donationOffer}/status', [AdminController::class, 'updateOfferStatus'])->name('admin.offers.status');
    Route::patch('admin/users/{user}/role', [AdminController::class, 'updateUserRole'])->name('admin.users.role');
});

require __DIR__.'/settings.php';
