<?php

namespace Database\Seeders;

use App\Models\BloodRequest;
use App\Models\DonationOffer;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

class DatabaseSeeder extends Seeder
{
    /**
     * Point d'entree principal pour injecter des donnees de demonstration.
     * On construit ici un petit jeu de donnees coherent pour l'admin,
     * les donneurs et les demandeurs.
     */
    public function run(): void
    {
        $this->clearPreviousDemoData();

        $admin = User::updateOrCreate(
            ['email' => 'admin@bloodlink.test'],
            [
                'name' => 'Administrateur BloodLink',
                'password' => 'password',
                'role' => User::ROLE_ADMIN,
                'blood_type' => 'O+',
                'phone' => '+2347000000001',
                'city' => 'Lagos',
                'is_available' => false,
            ],
        );

        $demoDonor = User::updateOrCreate(
            ['email' => 'donneur@bloodlink.test'],
            [
                'name' => 'Amina Diallo',
                'password' => 'password',
                'role' => User::ROLE_DONOR,
                'blood_type' => 'O+',
                'phone' => '+2347000000002',
                'city' => 'Lagos',
                'is_available' => true,
                'last_donation_at' => now()->subWeeks(9),
            ],
        );

        $demoRequester = User::updateOrCreate(
            ['email' => 'demandeur@bloodlink.test'],
            [
                'name' => 'Clinique Sainte Marie',
                'password' => 'password',
                'role' => User::ROLE_REQUESTER,
                'blood_type' => 'O+',
                'phone' => '+2347000000003',
                'city' => 'Lagos',
                'is_available' => false,
            ],
        );

        $donors = $this->seedDonors()->prepend($demoDonor);
        $requesters = $this->seedRequesters()->prepend($demoRequester);

        $requests = $this->seedBloodRequests($requesters);

        $this->seedDonationOffers($requests, $donors);

        // On garde une demande de base tres visible pour les premiers tests manuels.
        BloodRequest::updateOrCreate(
            [
                'requester_id' => $demoRequester->id,
                'patient_name' => 'Patient test',
            ],
            [
                'blood_type' => 'O+',
                'units_needed' => 2,
                'hospital' => 'Hopital General de Lagos',
                'city' => 'Lagos',
                'contact_phone' => '+2347000000004',
                'urgency' => BloodRequest::URGENCY_HIGH,
                'needed_on' => now()->addDay()->toDateString(),
                'notes' => 'Exemple de demande initiale pour valider le parcours.',
                'status' => BloodRequest::STATUS_PENDING,
            ],
        );

        // Le compte admin n'est pas disponible au don, mais on s'assure que le seeder le conserve.
        $admin->update(['is_available' => false]);
    }

    /**
     * Supprime les anciennes donnees de demonstration pour eviter les doublons.
     */
    private function clearPreviousDemoData(): void
    {
        DonationOffer::query()->delete();
        BloodRequest::query()->delete();

        User::query()
            ->where('email', 'test@example.com')
            ->orWhere('email', 'like', '%@bloodlink.demo')
            ->delete();
    }

    /**
     * Cree un ensemble de donneurs varies pour les recherches et filtres.
     */
    private function seedDonors(): Collection
    {
        $profiles = [
            ['name' => 'Chinedu Okafor', 'blood_type' => 'O-', 'city' => 'Lagos', 'available' => true],
            ['name' => 'Fatou Ndiaye', 'blood_type' => 'A+', 'city' => 'Abuja', 'available' => true],
            ['name' => 'Samuel Mensah', 'blood_type' => 'B+', 'city' => 'Accra', 'available' => false],
            ['name' => 'Ifeoma Nwosu', 'blood_type' => 'AB+', 'city' => 'Lagos', 'available' => true],
            ['name' => 'Mariam Traore', 'blood_type' => 'O+', 'city' => 'Cotonou', 'available' => true],
            ['name' => 'Koffi Adjei', 'blood_type' => 'A-', 'city' => 'Lome', 'available' => true],
            ['name' => 'Aissatou Bah', 'blood_type' => 'B-', 'city' => 'Dakar', 'available' => false],
            ['name' => 'David Eze', 'blood_type' => 'AB-', 'city' => 'Enugu', 'available' => true],
            ['name' => 'Grace Bassey', 'blood_type' => 'O+', 'city' => 'Calabar', 'available' => true],
            ['name' => 'Moussa Camara', 'blood_type' => 'A+', 'city' => 'Conakry', 'available' => false],
            ['name' => 'Ruth Afolabi', 'blood_type' => 'O-', 'city' => 'Ibadan', 'available' => true],
            ['name' => 'Jean Kouame', 'blood_type' => 'B+', 'city' => 'Abidjan', 'available' => true],
            ['name' => 'Esther Bello', 'blood_type' => 'A+', 'city' => 'Lagos', 'available' => true],
            ['name' => 'Pauline Sarr', 'blood_type' => 'AB+', 'city' => 'Dakar', 'available' => true],
            ['name' => 'Haruna Musa', 'blood_type' => 'O+', 'city' => 'Kano', 'available' => false],
            ['name' => 'Joy Ofori', 'blood_type' => 'B-', 'city' => 'Kumasi', 'available' => true],
        ];

        return collect($profiles)->map(function (array $profile, int $index) {
            return User::updateOrCreate(
                ['email' => 'donor.'.($index + 1).'@bloodlink.demo'],
                [
                    'name' => $profile['name'],
                    'password' => 'password',
                    'role' => User::ROLE_DONOR,
                    'blood_type' => $profile['blood_type'],
                    'phone' => '+23481'.str_pad((string) ($index + 10000001), 8, '0', STR_PAD_LEFT),
                    'city' => $profile['city'],
                    'is_available' => $profile['available'],
                    'last_donation_at' => now()->subDays(($index + 1) * 11),
                ],
            );
        });
    }

    /**
     * Cree plusieurs structures demandeuses: cliniques, hopitaux et banques de sang.
     */
    private function seedRequesters(): Collection
    {
        $profiles = [
            ['name' => 'Hopital Central Abuja', 'city' => 'Abuja'],
            ['name' => 'Clinique La Vie', 'city' => 'Lagos'],
            ['name' => 'Banque de Sang Cotonou', 'city' => 'Cotonou'],
            ['name' => 'Centre Medical Kumasi', 'city' => 'Kumasi'],
            ['name' => 'Hopital Universitaire Dakar', 'city' => 'Dakar'],
            ['name' => 'Centre de Sante Enugu', 'city' => 'Enugu'],
            ['name' => 'Hopital Regional Ibadan', 'city' => 'Ibadan'],
            ['name' => 'Clinique Saint Joseph', 'city' => 'Accra'],
        ];

        return collect($profiles)->map(function (array $profile, int $index) {
            return User::updateOrCreate(
                ['email' => 'requester.'.($index + 1).'@bloodlink.demo'],
                [
                    'name' => $profile['name'],
                    'password' => 'password',
                    'role' => User::ROLE_REQUESTER,
                    'blood_type' => fake()->randomElement(User::BLOOD_TYPES),
                    'phone' => '+23320'.str_pad((string) ($index + 100001), 6, '0', STR_PAD_LEFT),
                    'city' => $profile['city'],
                    'is_available' => false,
                ],
            );
        });
    }

    /**
     * Genere des demandes realistes avec differents niveaux d'urgence.
     */
    private function seedBloodRequests(Collection $requesters): Collection
    {
        $templates = [
            ['patient' => 'Mere en urgence obstetricale', 'hospital' => 'Hopital General', 'units' => 3, 'urgency' => BloodRequest::URGENCY_CRITICAL, 'status' => BloodRequest::STATUS_PENDING],
            ['patient' => 'Accident de circulation', 'hospital' => 'Centre Trauma', 'units' => 4, 'urgency' => BloodRequest::URGENCY_HIGH, 'status' => BloodRequest::STATUS_APPROVED],
            ['patient' => 'Transfusion pediatrique', 'hospital' => 'Hopital Enfants', 'units' => 2, 'urgency' => BloodRequest::URGENCY_HIGH, 'status' => BloodRequest::STATUS_PENDING],
            ['patient' => 'Intervention chirurgicale', 'hospital' => 'Clinique Sainte Anne', 'units' => 2, 'urgency' => BloodRequest::URGENCY_MEDIUM, 'status' => BloodRequest::STATUS_APPROVED],
            ['patient' => 'Reserve preventive', 'hospital' => 'Banque de Sang Regionale', 'units' => 5, 'urgency' => BloodRequest::URGENCY_LOW, 'status' => BloodRequest::STATUS_PENDING],
            ['patient' => 'Suivi hematologique', 'hospital' => 'Centre Specialise', 'units' => 1, 'urgency' => BloodRequest::URGENCY_MEDIUM, 'status' => BloodRequest::STATUS_FULFILLED],
            ['patient' => 'Cas neonatalogie', 'hospital' => 'Maternite Centrale', 'units' => 2, 'urgency' => BloodRequest::URGENCY_CRITICAL, 'status' => BloodRequest::STATUS_PENDING],
            ['patient' => 'Operation programmee', 'hospital' => 'Hopital de Reference', 'units' => 3, 'urgency' => BloodRequest::URGENCY_LOW, 'status' => BloodRequest::STATUS_CANCELLED],
        ];

        $requests = collect();

        foreach ($requesters as $index => $requester) {
            $template = $templates[$index % count($templates)];
            $bloodType = User::BLOOD_TYPES[$index % count(User::BLOOD_TYPES)];

            $requests->push(
                BloodRequest::create([
                    'requester_id' => $requester->id,
                    'patient_name' => $template['patient'].' '.($index + 1),
                    'blood_type' => $bloodType,
                    'units_needed' => $template['units'],
                    'hospital' => $template['hospital'].' '.$requester->city,
                    'city' => $requester->city,
                    'contact_phone' => $requester->phone,
                    'urgency' => $template['urgency'],
                    'needed_on' => now()->addDays(($index % 5) + 1)->toDateString(),
                    'notes' => 'Demande de demonstration pour les tests fonctionnels et la presentation du projet.',
                    'status' => $template['status'],
                ])
            );

            // Certaines structures ont une deuxieme demande pour rendre le dashboard plus riche.
            if ($index % 3 === 0) {
                $requests->push(
                    BloodRequest::create([
                        'requester_id' => $requester->id,
                        'patient_name' => 'Besoin complementaire '.($index + 1),
                        'blood_type' => User::BLOOD_TYPES[($index + 3) % count(User::BLOOD_TYPES)],
                        'units_needed' => (($index + 1) % 4) + 1,
                        'hospital' => 'Annexe '.$requester->city,
                        'city' => $requester->city,
                        'contact_phone' => $requester->phone,
                        'urgency' => $index % 2 === 0 ? BloodRequest::URGENCY_HIGH : BloodRequest::URGENCY_MEDIUM,
                        'needed_on' => now()->addDays(($index % 6) + 2)->toDateString(),
                        'notes' => 'Seconde demande de demonstration pour enrichir les statistiques.',
                        'status' => BloodRequest::STATUS_PENDING,
                    ])
                );
            }
        }

        return $requests;
    }

    /**
     * Associe des offres de don compatibles a chaque demande.
     */
    private function seedDonationOffers(Collection $requests, Collection $donors): void
    {
        $messages = [
            'Disponible demain matin apres 9h.',
            'Je peux me deplacer rapidement vers votre centre.',
            'Don possible en fin de journee.',
            'Je suis deja dans la ville et joignable immediatement.',
            'Merci de me confirmer l heure du passage.',
        ];

        foreach ($requests as $index => $request) {
            $compatibleDonors = $donors
                ->filter(fn (User $donor) => in_array($donor->blood_type, User::compatibleDonorBloodTypes($request->blood_type), true))
                ->values();

            $offersToCreate = min(3, max(1, ($index % 3) + 1), $compatibleDonors->count());
            $selectedDonors = $compatibleDonors->shuffle()->take($offersToCreate);

            foreach ($selectedDonors as $offerIndex => $donor) {
                $status = match ($request->status) {
                    BloodRequest::STATUS_FULFILLED => $offerIndex === 0 ? DonationOffer::STATUS_COMPLETED : DonationOffer::STATUS_ACCEPTED,
                    BloodRequest::STATUS_CANCELLED => DonationOffer::STATUS_DECLINED,
                    BloodRequest::STATUS_APPROVED => $offerIndex === 0 ? DonationOffer::STATUS_ACCEPTED : DonationOffer::STATUS_PENDING,
                    default => DonationOffer::STATUS_PENDING,
                };

                DonationOffer::create([
                    'blood_request_id' => $request->id,
                    'donor_id' => $donor->id,
                    'message' => $messages[($index + $offerIndex) % count($messages)],
                    'availability_date' => now()->addDays(($offerIndex % 4) + 1)->toDateString(),
                    'status' => $status,
                ]);
            }
        }
    }
}
