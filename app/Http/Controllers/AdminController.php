<?php

namespace App\Http\Controllers;

use App\Models\BloodRequest;
use App\Models\DonationOffer;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function updateRequestStatus(Request $request, BloodRequest $bloodRequest): RedirectResponse
    {
        $this->authorizeAdmin($request->user());

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                BloodRequest::STATUS_PENDING,
                BloodRequest::STATUS_APPROVED,
                BloodRequest::STATUS_FULFILLED,
                BloodRequest::STATUS_CANCELLED,
            ])],
        ]);

        $bloodRequest->update($validated);

        return back()->with('success', 'Le statut de la demande a ete mis a jour.');
    }

    public function updateOfferStatus(Request $request, DonationOffer $donationOffer): RedirectResponse
    {
        $this->authorizeAdmin($request->user());

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                DonationOffer::STATUS_PENDING,
                DonationOffer::STATUS_ACCEPTED,
                DonationOffer::STATUS_DECLINED,
                DonationOffer::STATUS_COMPLETED,
            ])],
        ]);

        $donationOffer->update($validated);

        return back()->with('success', 'Le statut de l offre a ete mis a jour.');
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $this->authorizeAdmin($request->user());

        $validated = $request->validate([
            'role' => ['required', Rule::in([
                User::ROLE_DONOR,
                User::ROLE_REQUESTER,
                User::ROLE_ADMIN,
            ])],
        ]);

        $user->update($validated);

        return back()->with('success', 'Le role utilisateur a ete mis a jour.');
    }

    private function authorizeAdmin(?User $user): void
    {
        abort_unless($user?->isAdmin(), 403);
    }
}
