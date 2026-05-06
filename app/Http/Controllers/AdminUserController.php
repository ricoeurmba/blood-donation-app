<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    /**
     * Page de gestion des utilisateurs pour l'administrateur.
     */
    public function index(Request $request): Response
    {
        $this->ensureAdmin($request->user());

        return Inertia::render('admin/users', [
            'users' => User::query()
                ->latest()
                ->get()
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
                ])
                ->values()
                ->all(),
            'stats' => [
                ['label' => 'Total utilisateurs', 'value' => User::count()],
                ['label' => 'Donneurs', 'value' => User::where('role', User::ROLE_DONOR)->count()],
                ['label' => 'Demandeurs', 'value' => User::where('role', User::ROLE_REQUESTER)->count()],
                ['label' => 'Administrateurs', 'value' => User::where('role', User::ROLE_ADMIN)->count()],
            ],
            'meta' => [
                'roles' => [User::ROLE_DONOR, User::ROLE_REQUESTER, User::ROLE_ADMIN],
                'bloodTypes' => User::BLOOD_TYPES,
            ],
        ]);
    }

    /**
     * Cree un nouvel utilisateur depuis l'espace admin.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->ensureAdmin($request->user());

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in([User::ROLE_DONOR, User::ROLE_REQUESTER, User::ROLE_ADMIN])],
            'blood_type' => ['nullable', Rule::in(User::BLOOD_TYPES)],
            'phone' => ['nullable', 'string', 'max:30'],
            'city' => ['nullable', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'is_available' => ['nullable', 'boolean'],
        ]);

        User::create([
            ...$validated,
            'is_available' => (bool) ($validated['is_available'] ?? false),
        ]);

        return back()->with('success', 'Utilisateur ajoute avec succes.');
    }

    /**
     * Met a jour un utilisateur existant.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $this->ensureAdmin($request->user());

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in([User::ROLE_DONOR, User::ROLE_REQUESTER, User::ROLE_ADMIN])],
            'blood_type' => ['nullable', Rule::in(User::BLOOD_TYPES)],
            'phone' => ['nullable', 'string', 'max:30'],
            'city' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'is_available' => ['nullable', 'boolean'],
        ]);

        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        $validated['is_available'] = (bool) ($validated['is_available'] ?? false);

        $user->update($validated);

        return back()->with('success', 'Utilisateur mis a jour avec succes.');
    }

    /**
     * Supprime un utilisateur.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        $admin = $request->user();
        $this->ensureAdmin($admin);

        abort_if($admin?->id === $user->id, 422, 'Vous ne pouvez pas supprimer votre propre compte.');

        $user->delete();

        return back()->with('success', 'Utilisateur supprime avec succes.');
    }

    private function ensureAdmin(?User $user): void
    {
        abort_unless($user?->isAdmin(), 403);
    }
}
