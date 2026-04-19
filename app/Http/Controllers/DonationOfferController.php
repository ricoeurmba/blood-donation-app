<?php

namespace App\Http\Controllers;

use App\Models\BloodRequest;
use App\Models\DonationOffer;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DonationOfferController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($user->isDonor(), 403);

        $validated = $request->validate([
            'blood_request_id' => ['required', 'string'],
            'availability_date' => ['required', 'date'],
            'message' => ['nullable', 'string', 'max:600'],
        ]);

        $bloodRequest = BloodRequest::findOrFail($validated['blood_request_id']);

        abort_if($bloodRequest->requester_id === $user->id, 422, 'Vous ne pouvez pas repondre a votre propre demande.');
        abort_if(in_array($bloodRequest->status, [BloodRequest::STATUS_CANCELLED, BloodRequest::STATUS_FULFILLED], true), 422, 'Cette demande n est plus ouverte.');

        DonationOffer::updateOrCreate(
            [
                'blood_request_id' => $bloodRequest->id,
                'donor_id' => $user->id,
            ],
            [
                'availability_date' => $validated['availability_date'],
                'message' => $validated['message'] ?? null,
                'status' => DonationOffer::STATUS_PENDING,
            ],
        );

        return back()->with('success', 'Votre proposition de don a ete envoyee.');
    }
}
