import { Form, Head } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MetricGrid } from '@/components/dashboard/metric-grid';
import { SectionTitle } from '@/components/dashboard/section-title';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type PageProps = {
    stats: Array<{ label: string; value: string | number }>;
    users: Array<{
        id: string;
        name: string;
        email: string;
        role: string;
        blood_type?: string | null;
        phone?: string | null;
        city?: string | null;
        is_available?: boolean;
        created_at?: string | null;
    }>;
    meta: {
        roles: string[];
        bloodTypes: string[];
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Espace admin', href: '/dashboard' },
    { title: 'Utilisateurs', href: '/admin/users' },
];

export default function AdminUsersPage({ stats, users, meta }: PageProps) {
    return (
        <>
            <Head title="Gestion des utilisateurs" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="rounded-[2rem] border border-red-100 bg-[radial-gradient(circle_at_top_right,#fecaca,transparent_28%),linear-gradient(135deg,#fff8f8,#ffffff)] p-6 shadow-sm">
                    <Badge variant="outline" className="border-red-200 text-red-700">
                        Administration
                    </Badge>
                    <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
                        Gestion des utilisateurs
                    </h1>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Ajoutez, modifiez, visualisez et supprimez les comptes de la plateforme
                        depuis un module dedie.
                    </p>

                    <div className="mt-6">
                        <MetricGrid stats={stats} />
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Ajouter un utilisateur"
                                description="Creation rapide d'un compte admin, donneur ou demandeur."
                            />
                        </CardHeader>
                        <CardContent>
                            <Form action="/admin/users" method="post" className="grid gap-4">
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">Nom complet</Label>
                                            <Input id="name" name="name" required />
                                            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input id="email" name="email" type="email" required />
                                            {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="role">Role</Label>
                                            <select id="role" name="role" className="border-input bg-background h-10 rounded-md border px-3 text-sm">
                                                {meta.roles.map((role) => (
                                                    <option key={role} value={role}>
                                                        {role}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid gap-2 md:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="blood_type">Groupe sanguin</Label>
                                                <select id="blood_type" name="blood_type" className="border-input bg-background h-10 rounded-md border px-3 text-sm">
                                                    <option value="">Non renseigne</option>
                                                    {meta.bloodTypes.map((type) => (
                                                        <option key={type} value={type}>
                                                            {type}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="phone">Telephone</Label>
                                                <Input id="phone" name="phone" />
                                            </div>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="city">Ville</Label>
                                            <Input id="city" name="city" />
                                        </div>
                                        <label className="flex items-center gap-2 text-sm text-slate-700">
                                            <input type="checkbox" name="is_available" value="1" />
                                            Disponible pour un don
                                        </label>
                                        <div className="grid gap-2 md:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="password">Mot de passe</Label>
                                                <Input id="password" name="password" type="password" required />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="password_confirmation">Confirmation</Label>
                                                <Input id="password_confirmation" name="password_confirmation" type="password" required />
                                            </div>
                                        </div>
                                        <Button type="submit" disabled={processing}>
                                            Ajouter l'utilisateur
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Liste des utilisateurs"
                                description="Edition rapide des fiches utilisateurs et suppression securisee."
                            />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {users.map((user) => (
                                <div key={user.id} className="rounded-2xl border border-slate-200 p-4">
                                    <Form action={`/admin/users/${user.id}`} method="patch">
                                        {({ processing }) => (
                                            <>
                                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                                    <div>
                                                        <p className="font-semibold text-slate-950">{user.name}</p>
                                                        <p className="text-sm text-slate-500">
                                                            Cree le {user.created_at ?? 'N/A'}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline">{user.role}</Badge>
                                                        <Badge variant={user.is_available ? 'default' : 'secondary'}>
                                                            {user.is_available ? 'Disponible' : 'Indisponible'}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="grid gap-4 md:grid-cols-2">
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`name-${user.id}`}>Nom</Label>
                                                        <Input id={`name-${user.id}`} name="name" defaultValue={user.name} required />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`email-${user.id}`}>Email</Label>
                                                        <Input id={`email-${user.id}`} name="email" type="email" defaultValue={user.email} required />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`role-${user.id}`}>Role</Label>
                                                        <select
                                                            id={`role-${user.id}`}
                                                            name="role"
                                                            defaultValue={user.role}
                                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                                        >
                                                            {meta.roles.map((role) => (
                                                                <option key={role} value={role}>
                                                                    {role}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`blood-type-${user.id}`}>Groupe sanguin</Label>
                                                        <select
                                                            id={`blood-type-${user.id}`}
                                                            name="blood_type"
                                                            defaultValue={user.blood_type ?? ''}
                                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                                        >
                                                            <option value="">Non renseigne</option>
                                                            {meta.bloodTypes.map((type) => (
                                                                <option key={type} value={type}>
                                                                    {type}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`phone-${user.id}`}>Telephone</Label>
                                                        <Input id={`phone-${user.id}`} name="phone" defaultValue={user.phone ?? ''} />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`city-${user.id}`}>Ville</Label>
                                                        <Input id={`city-${user.id}`} name="city" defaultValue={user.city ?? ''} />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`password-${user.id}`}>Nouveau mot de passe</Label>
                                                        <Input id={`password-${user.id}`} name="password" type="password" />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`password-confirm-${user.id}`}>Confirmation</Label>
                                                        <Input id={`password-confirm-${user.id}`} name="password_confirmation" type="password" />
                                                    </div>
                                                </div>

                                                <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
                                                    <input
                                                        type="checkbox"
                                                        name="is_available"
                                                        value="1"
                                                        defaultChecked={Boolean(user.is_available)}
                                                    />
                                                    Disponible pour un don
                                                </label>

                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    <Button type="submit" disabled={processing}>
                                                        Enregistrer
                                                    </Button>
                                                </div>
                                            </>
                                        )}
                                    </Form>

                                    <Form action={`/admin/users/${user.id}`} method="delete" className="mt-2">
                                        {({ processing: deleting }) => (
                                            <Button type="submit" variant="destructive" disabled={deleting}>
                                                Supprimer
                                            </Button>
                                        )}
                                    </Form>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

AdminUsersPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);
