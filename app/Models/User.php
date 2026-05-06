<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'blood_type',
    'phone',
    'city',
    'last_donation_at',
    'is_available',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    public const ROLE_ADMIN = 'admin';
    public const ROLE_DONOR = 'donneur';
    public const ROLE_REQUESTER = 'demandeur';

    public const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    public const BLOOD_COMPATIBILITY = [
        'O-' => ['O-'],
        'O+' => ['O-', 'O+'],
        'A-' => ['O-', 'A-'],
        'A+' => ['O-', 'O+', 'A-', 'A+'],
        'B-' => ['O-', 'B-'],
        'B+' => ['O-', 'O+', 'B-', 'B+'],
        'AB-' => ['O-', 'A-', 'B-', 'AB-'],
        'AB+' => ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    ];

    /**
     * Inverse pratique de la matrice ABO/Rhesus.
     * Permet de savoir pour quels receveurs un donneur peut donner.
     */
    public const DONOR_COMPATIBILITY = [
        'O-' => ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        'O+' => ['O+', 'A+', 'B+', 'AB+'],
        'A-' => ['A-', 'A+', 'AB-', 'AB+'],
        'A+' => ['A+', 'AB+'],
        'B-' => ['B-', 'B+', 'AB-', 'AB+'],
        'B+' => ['B+', 'AB+'],
        'AB-' => ['AB-', 'AB+'],
        'AB+' => ['AB+'],
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_donation_at' => 'datetime',
            'is_available' => 'boolean',
        ];
    }

    public function bloodRequests(): HasMany
    {
        return $this->hasMany(BloodRequest::class, 'requester_id');
    }

    public function donationOffers(): HasMany
    {
        return $this->hasMany(DonationOffer::class, 'donor_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isDonor(): bool
    {
        return $this->role === self::ROLE_DONOR;
    }

    public function isRequester(): bool
    {
        return $this->role === self::ROLE_REQUESTER;
    }

    public static function compatibleDonorBloodTypes(?string $recipientBloodType): array
    {
        if (! $recipientBloodType || ! array_key_exists($recipientBloodType, self::BLOOD_COMPATIBILITY)) {
            return self::BLOOD_TYPES;
        }

        return self::BLOOD_COMPATIBILITY[$recipientBloodType];
    }

    /**
     * Retourne les groupes de receveurs compatibles avec le donneur.
     */
    public static function compatibleRecipientBloodTypes(?string $donorBloodType): array
    {
        if (! $donorBloodType || ! array_key_exists($donorBloodType, self::DONOR_COMPATIBILITY)) {
            return self::BLOOD_TYPES;
        }

        return self::DONOR_COMPATIBILITY[$donorBloodType];
    }
}
