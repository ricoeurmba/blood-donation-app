<?php

namespace App\Http\Controllers;

use App\Models\BloodRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BloodRequestController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($user->isRequester(), 403);

        $validated = $request->validate([
            'patient_name' => ['required', 'string', 'max:255'],
            'blood_type' => ['required', Rule::in(User::BLOOD_TYPES)],
            'units_needed' => ['required', 'integer', 'min:1', 'max:20'],
            'hospital' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:255'],
            'contact_phone' => ['required', 'string', 'max:30'],
            'urgency' => ['required', Rule::in([
                BloodRequest::URGENCY_LOW,
                BloodRequest::URGENCY_MEDIUM,
                BloodRequest::URGENCY_HIGH,
                BloodRequest::URGENCY_CRITICAL,
            ])],
            'needed_on' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        BloodRequest::create([
            ...$validated,
            'requester_id' => $user->id,
            'status' => BloodRequest::STATUS_PENDING,
        ]);

        return back()->with('success', 'La demande de sang a ete enregistree.');
    }

    public function updateStatus(Request $request, BloodRequest $bloodRequest): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($user->isRequester() && $bloodRequest->requester_id === $user->id, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                BloodRequest::STATUS_CANCELLED,
                BloodRequest::STATUS_FULFILLED,
            ])],
        ]);

        $bloodRequest->update($validated);

        return back()->with('success', 'Le statut de la demande a ete mis a jour.');
    }
}
