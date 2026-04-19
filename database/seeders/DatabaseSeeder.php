<?php

namespace Database\Seeders;

use App\Models\BloodRequest;
use App\Models\DonationOffer;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::where('email', 'test@example.com')->delete();

        User::firstOrCreate(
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

        $donor = User::firstOrCreate(
            ['email' => 'donneur@bloodlink.test'],
            [
                'name' => 'Amina Diallo',
                'password' => 'password',
                'role' => User::ROLE_DONOR,
                'blood_type' => 'O+',
                'phone' => '+2347000000002',
                'city' => 'Lagos',
                'is_available' => true,
            ],
        );

        $requester = User::firstOrCreate(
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

        $bloodRequest = BloodRequest::firstOrCreate(
            [
                'requester_id' => $requester->id,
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

        DonationOffer::firstOrCreate(
            [
                'blood_request_id' => $bloodRequest->id,
                'donor_id' => $donor->id,
            ],
            [
                'availability_date' => now()->addDay()->toDateString(),
                'message' => 'Je suis disponible demain matin.',
                'status' => DonationOffer::STATUS_PENDING,
            ],
        );
    }
}
