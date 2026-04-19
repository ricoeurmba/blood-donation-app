<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'blood_type' => $user->blood_type,
                    'phone' => $user->phone,
                    'city' => $user->city,
                    'is_available' => $user->is_available,
                    'last_donation_at' => optional($user->last_donation_at)->format('Y-m-d'),
                    'email_verified_at' => optional($user->email_verified_at)->toISOString(),
                    'two_factor_enabled' => ! is_null($user->two_factor_secret),
                    'created_at' => optional($user->created_at)->toISOString(),
                    'updated_at' => optional($user->updated_at)->toISOString(),
                ] : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
