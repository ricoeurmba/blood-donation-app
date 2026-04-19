<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'requester_id',
    'patient_name',
    'blood_type',
    'units_needed',
    'hospital',
    'city',
    'contact_phone',
    'urgency',
    'needed_on',
    'notes',
    'status',
])]
class BloodRequest extends Model
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_FULFILLED = 'fulfilled';
    public const STATUS_CANCELLED = 'cancelled';

    public const URGENCY_LOW = 'basse';
    public const URGENCY_MEDIUM = 'moyenne';
    public const URGENCY_HIGH = 'haute';
    public const URGENCY_CRITICAL = 'critique';

    protected function casts(): array
    {
        return [
            'units_needed' => 'integer',
            'needed_on' => 'date',
        ];
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function offers(): HasMany
    {
        return $this->hasMany(DonationOffer::class, 'blood_request_id');
    }
}
