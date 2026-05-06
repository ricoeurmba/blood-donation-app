<?php

namespace App\Http\Controllers;

use App\Models\BloodRequest;
use App\Models\DonationOffer;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Point d'entree principal du tableau de bord.
     * On renvoie une page Inertia differente selon le role.
     */
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $donorSearch = $this->donorSearchFilters($request);

        return Inertia::render($this->dashboardComponentFor($user), [
            'stats' => $this->statsFor($user),
            'bloodRequests' => $this->bloodRequestsFor($user),
            'donationOffers' => $this->donationOffersFor($user),
            'users' => $user->isAdmin() ? $this->usersForAdmin() : [],
            'donorSearch' => $donorSearch,
            'matchingDonors' => ($user->isAdmin() || $user->isRequester())
                ? $this->matchingDonorsFor($user, $donorSearch)
                : [],
            'meta' => [
                'roles' => [User::ROLE_DONOR, User::ROLE_REQUESTER, User::ROLE_ADMIN],
                'bloodTypes' => User::BLOOD_TYPES,
                'compatibility' => User::BLOOD_COMPATIBILITY,
                'urgencies' => [
                    BloodRequest::URGENCY_LOW,
                    BloodRequest::URGENCY_MEDIUM,
                    BloodRequest::URGENCY_HIGH,
                    BloodRequest::URGENCY_CRITICAL,
                ],
                'requestStatuses' => [
                    BloodRequest::STATUS_PENDING,
                    BloodRequest::STATUS_APPROVED,
                    BloodRequest::STATUS_FULFILLED,
                    BloodRequest::STATUS_CANCELLED,
                ],
                'offerStatuses' => [
                    DonationOffer::STATUS_PENDING,
                    DonationOffer::STATUS_ACCEPTED,
                    DonationOffer::STATUS_DECLINED,
                    DonationOffer::STATUS_COMPLETED,
                ],
            ],
        ]);
    }

    /**
     * Choisit la page front a afficher pour le role connecte.
     */
    private function dashboardComponentFor(User $user): string
    {
        return match (true) {
            $user->isAdmin() => 'admin/overview',
            $user->isDonor() => 'donor/overview',
            default => 'requester/overview',
        };
    }

    /**
     * Normalise les filtres de recherche de donneurs.
     */
    private function donorSearchFilters(Request $request): array
    {
        $bloodType = $request->string('blood_type')->toString();

        return [
            'blood_type' => in_array($bloodType, User::BLOOD_TYPES, true) ? $bloodType : '',
            'city' => trim($request->string('city')->toString()),
            'available_only' => $request->boolean('available_only', true),
        ];
    }

    /**
     * Construit les KPI differents selon le role.
     */
    private function statsFor(User $user): array
    {
        if ($user->isAdmin()) {
            return [
                ['label' => 'Demandes actives', 'value' => BloodRequest::whereIn('status', [BloodRequest::STATUS_PENDING, BloodRequest::STATUS_APPROVED])->count()],
                ['label' => 'Donneurs inscrits', 'value' => User::where('role', User::ROLE_DONOR)->count()],
                ['label' => 'Demandeurs inscrits', 'value' => User::where('role', User::ROLE_REQUESTER)->count()],
                ['label' => 'Offres en attente', 'value' => DonationOffer::where('status', DonationOffer::STATUS_PENDING)->count()],
            ];
        }

        if ($user->isDonor()) {
            return [
                ['label' => 'Demandes compatibles', 'value' => BloodRequest::whereIn('status', [BloodRequest::STATUS_PENDING, BloodRequest::STATUS_APPROVED])->whereIn('blood_type', User::compatibleRecipientBloodTypes($user->blood_type))->count()],
                ['label' => 'Mes propositions', 'value' => DonationOffer::where('donor_id', $user->id)->count()],
                ['label' => 'Dons confirmes', 'value' => DonationOffer::where('donor_id', $user->id)->where('status', DonationOffer::STATUS_COMPLETED)->count()],
                ['label' => 'Disponibilite', 'value' => $user->is_available ? 'Disponible' : 'A confirmer'],
            ];
        }

        return [
            ['label' => 'Mes demandes', 'value' => BloodRequest::where('requester_id', $user->id)->count()],
            ['label' => 'Demandes actives', 'value' => BloodRequest::where('requester_id', $user->id)->whereIn('status', [BloodRequest::STATUS_PENDING, BloodRequest::STATUS_APPROVED])->count()],
            ['label' => 'Offres recues', 'value' => DonationOffer::whereIn('blood_request_id', BloodRequest::where('requester_id', $user->id)->pluck('id')->all())->count()],
            ['label' => 'Demandes cloturees', 'value' => BloodRequest::where('requester_id', $user->id)->where('status', BloodRequest::STATUS_FULFILLED)->count()],
        ];
    }

    /**
     * Charge les demandes de sang visibles par le role courant.
     */
    private function bloodRequestsFor(User $user): array
    {
        $query = BloodRequest::query()->with(['requester', 'offers.donor'])->latest();

        if ($user->isDonor()) {
            $query->whereIn('status', [BloodRequest::STATUS_PENDING, BloodRequest::STATUS_APPROVED]);

            if ($user->blood_type) {
                $query->whereIn('blood_type', User::compatibleRecipientBloodTypes($user->blood_type));
            }
        }

        if ($user->isRequester()) {
            $query->where('requester_id', $user->id);
        }

        return $query->limit($user->isAdmin() ? 12 : 8)->get()
            ->map(fn (BloodRequest $bloodRequest) => [
                'id' => $bloodRequest->id,
                'patient_name' => $bloodRequest->patient_name,
                'blood_type' => $bloodRequest->blood_type,
                'units_needed' => $bloodRequest->units_needed,
                'hospital' => $bloodRequest->hospital,
                'city' => $bloodRequest->city,
                'contact_phone' => $bloodRequest->contact_phone,
                'urgency' => $bloodRequest->urgency,
                'needed_on' => optional($bloodRequest->needed_on)->format('Y-m-d'),
                'notes' => $bloodRequest->notes,
                'status' => $bloodRequest->status,
                'created_at' => optional($bloodRequest->created_at)->format('Y-m-d H:i'),
                'requester' => $bloodRequest->requester ? [
                    'id' => $bloodRequest->requester->id,
                    'name' => $bloodRequest->requester->name,
                    'city' => $bloodRequest->requester->city,
                    'phone' => $bloodRequest->requester->phone,
                ] : null,
                'offers_count' => $bloodRequest->offers->count(),
                'offers' => $bloodRequest->offers->map(fn (DonationOffer $offer) => [
                    'id' => $offer->id,
                    'status' => $offer->status,
                    'message' => $offer->message,
                    'availability_date' => optional($offer->availability_date)->format('Y-m-d'),
                    'donor' => $offer->donor ? [
                        'id' => $offer->donor->id,
                        'name' => $offer->donor->name,
                        'blood_type' => $offer->donor->blood_type,
                        'phone' => $offer->donor->phone,
                        'city' => $offer->donor->city,
                    ] : null,
                ])->values()->all(),
            ])->values()->all();
    }

    /**
     * Charge les offres de dons reliees a l'utilisateur courant.
     */
    private function donationOffersFor(User $user): array
    {
        $query = DonationOffer::query()->with(['bloodRequest.requester', 'donor'])->latest();

        if ($user->isDonor()) {
            $query->where('donor_id', $user->id);
        }

        if ($user->isRequester()) {
            $query->whereIn('blood_request_id', BloodRequest::where('requester_id', $user->id)->pluck('id')->all());
        }

        return $query->limit(12)->get()
            ->map(fn (DonationOffer $offer) => [
                'id' => $offer->id,
                'status' => $offer->status,
                'message' => $offer->message,
                'availability_date' => optional($offer->availability_date)->format('Y-m-d'),
                'donor' => $offer->donor ? [
                    'id' => $offer->donor->id,
                    'name' => $offer->donor->name,
                    'blood_type' => $offer->donor->blood_type,
                    'phone' => $offer->donor->phone,
                    'city' => $offer->donor->city,
                ] : null,
                'blood_request' => $offer->bloodRequest ? [
                    'id' => $offer->bloodRequest->id,
                    'patient_name' => $offer->bloodRequest->patient_name,
                    'blood_type' => $offer->bloodRequest->blood_type,
                    'hospital' => $offer->bloodRequest->hospital,
                    'city' => $offer->bloodRequest->city,
                    'status' => $offer->bloodRequest->status,
                ] : null,
            ])->values()->all();
    }

    /**
     * Vue reduite des utilisateurs pour le tableau de bord admin.
     */
    private function usersForAdmin(): array
    {
        return User::query()->latest()->limit(8)->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'blood_type' => $user->blood_type,
                'phone' => $user->phone,
                'city' => $user->city,
                'is_available' => $user->is_available,
                'created_at' => optional($user->created_at)->format('Y-m-d H:i'),
            ])->values()->all();
    }

    /**
     * Recherche de donneurs pour l'admin et le demandeur.
     */
    private function matchingDonorsFor(User $user, array $filters): array
    {
        $query = User::query()
            ->where('role', User::ROLE_DONOR)
            ->orderByDesc('is_available')
            ->orderBy('name');

        if ($filters['available_only']) {
            $query->where('is_available', true);
        }

        if ($filters['city'] !== '') {
            $query->where('city', 'like', '%'.$filters['city'].'%');
        }

        if ($filters['blood_type'] !== '') {
            $query->whereIn('blood_type', User::compatibleDonorBloodTypes($filters['blood_type']));
        }

        if ($user->isRequester()) {
            $query->where('id', '!=', $user->id);
        }

        return $query->limit(20)->get()
            ->map(fn (User $donor) => [
                'id' => $donor->id,
                'name' => $donor->name,
                'email' => $donor->email,
                'blood_type' => $donor->blood_type,
                'phone' => $donor->phone,
                'city' => $donor->city,
                'is_available' => $donor->is_available,
                'last_donation_at' => optional($donor->last_donation_at)->format('Y-m-d'),
                'compatible_for' => $filters['blood_type'] !== ''
                    ? in_array($donor->blood_type, User::compatibleDonorBloodTypes($filters['blood_type']), true)
                    : null,
            ])
            ->values()
            ->all();
    }
}
