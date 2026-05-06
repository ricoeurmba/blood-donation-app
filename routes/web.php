<?php

// Routes metier de l'application de gestion de dons de sang.

use App\Http\Controllers\AdminUserController;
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
    // Tableau de bord principal. La page exacte depend du role connecte.
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Gestion des demandes de sang.
    Route::post('blood-requests', [BloodRequestController::class, 'store'])->name('blood-requests.store');
    Route::patch('blood-requests/{bloodRequest}/status', [BloodRequestController::class, 'updateStatus'])->name('blood-requests.status');

    // Gestion des propositions de don.
    Route::post('donation-offers', [DonationOfferController::class, 'store'])->name('donation-offers.store');

    // Actions rapides d'administration sur les demandes et les offres.
    Route::patch('admin/requests/{bloodRequest}/status', [AdminController::class, 'updateRequestStatus'])->name('admin.requests.status');
    Route::patch('admin/offers/{donationOffer}/status', [AdminController::class, 'updateOfferStatus'])->name('admin.offers.status');

    // CRUD complet des utilisateurs cote admin.
    Route::get('admin/users', [AdminUserController::class, 'index'])->name('admin.users.index');
    Route::post('admin/users', [AdminUserController::class, 'store'])->name('admin.users.store');
    Route::patch('admin/users/{user}', [AdminUserController::class, 'update'])->name('admin.users.update');
    Route::delete('admin/users/{user}', [AdminUserController::class, 'destroy'])->name('admin.users.destroy');
});

require __DIR__.'/settings.php';
