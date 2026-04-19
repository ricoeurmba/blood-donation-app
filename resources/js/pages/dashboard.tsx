import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Metric = {
    label: string;
    value: string | number;
};

type DonorSearch = {
    blood_type: string;
    city: string;
    available_only: boolean;
};

type MatchingDonor = {
    id: string;
    name: string;
    email: string;
    blood_type?: string | null;
    phone?: string | null;
    city?: string | null;
    is_available?: boolean;
    last_donation_at?: string | null;
    compatible_for?: boolean | null;
};

type PageProps = {
    auth: {
        user: {
            id: string;
            name: string;
            role: 'admin' | 'donneur' | 'demandeur';
        };
    };
    stats: Metric[];
    donorSearch: DonorSearch;
    matchingDonors: MatchingDonor[];
    bloodRequests: Array<{
        id: string;
        patient_name: string;
        blood_type: string;
        units_needed: number;
        hospital: string;
        city: string;
        contact_phone: string;
        urgency: string;
        needed_on?: string | null;
        notes?: string | null;
        status: string;
        offers_count: number;
        requester?: {
            name: string;
            phone?: string | null;
        } | null;
        offers: Array<{
            id: string;
            status: string;
            message?: string | null;
            availability_date?: string | null;
            donor?: {
                name: string;
                blood_type?: string | null;
                phone?: string | null;
                city?: string | null;
            } | null;
        }>;
    }>;
    donationOffers: Array<{
        id: string;
        status: string;
        message?: string | null;
        availability_date?: string | null;
        donor?: {
            name: string;
            phone?: string | null;
        } | null;
        blood_request?: {
            patient_name: string;
            blood_type: string;
            hospital: string;
        } | null;
    }>;
    users: Array<{
        id: string;
        name: string;
        email: string;
        role: string;
        blood_type?: string | null;
        city?: string | null;
    }>;
    meta: {
        roles: string[];
        bloodTypes: string[];
        compatibility: Record<string, string[]>;
        urgencies: string[];
        requestStatuses: string[];
        offerStatuses: string[];
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

function statusVariant(status: string) {
    if (['fulfilled', 'completed', 'accepted', 'approved'].includes(status)) {
        return 'default';
    }

    if (['cancelled', 'declined'].includes(status)) {
        return 'destructive';
    }

    return 'secondary';
}

function SectionTitle({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-950">{title}</h2>
            <p className="text-sm text-slate-600">{description}</p>
        </div>
    );
}

export default function DashboardPage({
    stats,
    donorSearch,
    matchingDonors,
    bloodRequests,
    donationOffers,
    users,
    meta,
}: PageProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    const isAdmin = user.role === 'admin';
    const isDonor = user.role === 'donneur';
    const isRequester = user.role === 'demandeur';
    const compatibleTypes = donorSearch.blood_type
        ? meta.compatibility[donorSearch.blood_type] ?? []
        : [];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="rounded-[2rem] border border-red-100 bg-[radial-gradient(circle_at_top_right,#fecaca,transparent_30%),linear-gradient(135deg,#fff7f7,#ffffff)] p-6 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="space-y-3">
                            <Badge variant="outline" className="border-red-200 text-red-700">
                                {user.role}
                            </Badge>
                            <div>
                                <h1 className="text-3xl font-black tracking-tight text-slate-950">
                                    Bonjour {user.name}
                                </h1>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                                    {isAdmin && 'Vous pilotez les demandes, les propositions, les roles et la recherche de donneurs.'}
                                    {isDonor && 'Voici les demandes compatibles avec votre profil et le suivi de vos engagements.'}
                                    {isRequester && 'Publiez vos besoins, trouvez des donneurs compatibles et suivez les retours en temps reel.'}
                                </p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[420px]">
                            {stats.map((metric) => (
                                <div
                                    key={metric.label}
                                    className="rounded-2xl border border-white/80 bg-white/90 p-4"
                                >
                                    <p className="text-sm text-slate-500">{metric.label}</p>
                                    <p className="mt-2 text-2xl font-black text-slate-950">
                                        {metric.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {(isAdmin || isRequester) && (
                    <Card className="border-red-100">
                        <CardHeader>
                            <SectionTitle
                                title="Recherche de donneurs"
                                description="Filtrez les donneurs par groupe compatible, ville et disponibilite."
                            />
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <Form action="/dashboard" method="get" className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto]">
                                {({ processing }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="search-blood-type">Groupe du receveur</Label>
                                            <select
                                                id="search-blood-type"
                                                name="blood_type"
                                                defaultValue={donorSearch.blood_type}
                                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                            >
                                                <option value="">Tous les groupes</option>
                                                {meta.bloodTypes.map((type) => (
                                                    <option key={type} value={type}>
                                                        {type}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="search-city">Ville</Label>
                                            <Input
                                                id="search-city"
                                                name="city"
                                                defaultValue={donorSearch.city}
                                                placeholder="Ex: Lagos"
                                            />
                                        </div>
                                        <div className="flex items-end">
                                            <label className="flex h-10 items-center gap-2 rounded-md border px-3 text-sm">
                                                <input
                                                    type="checkbox"
                                                    name="available_only"
                                                    value="1"
                                                    defaultChecked={donorSearch.available_only}
                                                />
                                                Disponibles seulement
                                            </label>
                                        </div>
                                        <div className="flex items-end gap-2">
                                            <Button type="submit" disabled={processing}>
                                                Rechercher
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link href={dashboard()}>Reinitialiser</Link>
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>

                            {donorSearch.blood_type && (
                                <div className="rounded-2xl bg-red-50 p-4">
                                    <p className="text-sm font-medium text-slate-700">
                                        Groupes compatibles pour un receveur {donorSearch.blood_type}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {compatibleTypes.map((type) => (
                                            <Badge key={type}>{type}</Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid gap-3">
                                {matchingDonors.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Aucun donneur correspondant a cette recherche.
                                    </p>
                                )}

                                {matchingDonors.map((donor) => (
                                    <div
                                        key={donor.id}
                                        className="rounded-2xl border border-slate-200 p-4"
                                    >
                                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-semibold text-slate-950">
                                                        {donor.name}
                                                    </p>
                                                    {donor.blood_type && <Badge>{donor.blood_type}</Badge>}
                                                    {donor.compatible_for && (
                                                        <Badge variant="outline" className="border-green-200 text-green-700">
                                                            Compatible
                                                        </Badge>
                                                    )}
                                                    <Badge variant={donor.is_available ? 'default' : 'secondary'}>
                                                        {donor.is_available ? 'Disponible' : 'Indisponible'}
                                                    </Badge>
                                                </div>
                                                <p className="mt-1 text-sm text-slate-600">
                                                    {donor.city ?? 'Ville non renseignee'} • {donor.phone ?? 'Telephone non renseigne'}
                                                </p>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    {donor.email}
                                                    {donor.last_donation_at ? ` • Dernier don ${donor.last_donation_at}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {isRequester && (
                    <Card className="border-red-100">
                        <CardHeader>
                            <SectionTitle
                                title="Nouvelle demande de sang"
                                description="Remplissez les informations cles pour alerter rapidement les donneurs."
                            />
                        </CardHeader>
                        <CardContent>
                            <Form action="/blood-requests" method="post" className="grid gap-4 md:grid-cols-2">
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="patient_name">Nom du patient</Label>
                                            <Input id="patient_name" name="patient_name" required />
                                            {errors.patient_name && <p className="text-sm text-red-600">{errors.patient_name}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="blood_type">Groupe sanguin</Label>
                                            <select
                                                id="blood_type"
                                                name="blood_type"
                                                required
                                                defaultValue={meta.bloodTypes[0]}
                                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                            >
                                                {meta.bloodTypes.map((type) => (
                                                    <option key={type} value={type}>
                                                        {type}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="units_needed">Poches demandees</Label>
                                            <Input id="units_needed" name="units_needed" type="number" min="1" max="20" required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="urgency">Urgence</Label>
                                            <select
                                                id="urgency"
                                                name="urgency"
                                                required
                                                defaultValue={meta.urgencies[1]}
                                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                            >
                                                {meta.urgencies.map((urgency) => (
                                                    <option key={urgency} value={urgency}>
                                                        {urgency}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="hospital">Hopital</Label>
                                            <Input id="hospital" name="hospital" required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="city">Ville</Label>
                                            <Input id="city" name="city" required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="contact_phone">Telephone</Label>
                                            <Input id="contact_phone" name="contact_phone" required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="needed_on">Date souhaitee</Label>
                                            <Input id="needed_on" name="needed_on" type="date" required />
                                        </div>
                                        <div className="grid gap-2 md:col-span-2">
                                            <Label htmlFor="notes">Notes</Label>
                                            <textarea
                                                id="notes"
                                                name="notes"
                                                className="border-input bg-background min-h-28 rounded-md border px-3 py-2 text-sm"
                                                placeholder="Informations complementaires, contexte medical, contact terrain..."
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <Button type="submit" disabled={processing}>
                                                Publier la demande
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title={isAdmin ? 'Demandes recentes' : isDonor ? 'Demandes compatibles' : 'Mes demandes'}
                                description="Vue synthese des besoins en sang et de leur progression."
                            />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {bloodRequests.length === 0 && <p className="text-sm text-slate-500">Aucune demande pour le moment.</p>}

                            {bloodRequests.map((request) => (
                                <div key={request.id} className="rounded-2xl border border-slate-200 p-4">
                                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-lg font-bold text-slate-950">{request.patient_name}</h3>
                                                <Badge>{request.blood_type}</Badge>
                                                <Badge variant={statusVariant(request.status)}>{request.status}</Badge>
                                                <Badge variant="outline">{request.urgency}</Badge>
                                            </div>
                                            <p className="text-sm text-slate-600">
                                                {request.units_needed} poches a {request.hospital}, {request.city}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                Besoin pour le {request.needed_on} • Contact {request.contact_phone}
                                            </p>
                                            {request.requester && isAdmin && (
                                                <p className="text-sm text-slate-500">
                                                    Demandeur: {request.requester.name} • {request.requester.phone}
                                                </p>
                                            )}
                                            {request.notes && <p className="text-sm leading-6 text-slate-600">{request.notes}</p>}
                                        </div>

                                        <div className="space-y-3 lg:min-w-[250px]">
                                            <p className="text-sm text-slate-500">{request.offers_count} proposition(s)</p>

                                            {isDonor && request.status !== 'fulfilled' && request.status !== 'cancelled' && (
                                                <Form
                                                    action="/donation-offers"
                                                    method="post"
                                                    className="space-y-2 rounded-xl border border-red-100 bg-red-50/40 p-3"
                                                >
                                                    {({ processing }) => (
                                                        <>
                                                            <input type="hidden" name="blood_request_id" value={request.id} />
                                                            <div className="rounded-lg bg-white/80 p-3 text-sm text-slate-600">
                                                                Groupes compatibles pour ce receveur:
                                                                <div className="mt-2 flex flex-wrap gap-2">
                                                                    {(meta.compatibility[request.blood_type] ?? []).map((type) => (
                                                                        <Badge key={type} variant="outline">
                                                                            {type}
                                                                        </Badge>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <div className="grid gap-2">
                                                                <Label htmlFor={`availability-${request.id}`}>Disponible le</Label>
                                                                <Input id={`availability-${request.id}`} name="availability_date" type="date" required />
                                                            </div>
                                                            <div className="grid gap-2">
                                                                <Label htmlFor={`message-${request.id}`}>Message</Label>
                                                                <textarea
                                                                    id={`message-${request.id}`}
                                                                    name="message"
                                                                    className="border-input bg-background min-h-20 rounded-md border px-3 py-2 text-sm"
                                                                    placeholder="Ex: disponible demain matin."
                                                                />
                                                            </div>
                                                            <Button type="submit" disabled={processing} className="w-full">
                                                                Proposer un don
                                                            </Button>
                                                        </>
                                                    )}
                                                </Form>
                                            )}

                                            {isAdmin && (
                                                <Form action={`/admin/requests/${request.id}/status`} method="patch" className="flex gap-2">
                                                    {({ processing }) => (
                                                        <>
                                                            <select
                                                                name="status"
                                                                defaultValue={request.status}
                                                                className="border-input bg-background h-10 flex-1 rounded-md border px-3 text-sm"
                                                            >
                                                                {meta.requestStatuses.map((status) => (
                                                                    <option key={status} value={status}>
                                                                        {status}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <Button type="submit" disabled={processing}>
                                                                Mettre a jour
                                                            </Button>
                                                        </>
                                                    )}
                                                </Form>
                                            )}

                                            {isRequester && ['pending', 'approved'].includes(request.status) && (
                                                <div className="flex gap-2">
                                                    <Form action={`/blood-requests/${request.id}/status`} method="patch">
                                                        <input type="hidden" name="status" value="fulfilled" />
                                                        <Button type="submit" variant="outline">
                                                            Marquer comme satisfaite
                                                        </Button>
                                                    </Form>
                                                    <Form action={`/blood-requests/${request.id}/status`} method="patch">
                                                        <input type="hidden" name="status" value="cancelled" />
                                                        <Button type="submit" variant="outline">
                                                            Annuler
                                                        </Button>
                                                    </Form>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {(isAdmin || isRequester) && request.offers.length > 0 && (
                                        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                                            {request.offers.map((offer) => (
                                                <div key={offer.id} className="rounded-xl bg-slate-50 p-3">
                                                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                                                        <div className="space-y-1">
                                                            <p className="font-semibold text-slate-900">
                                                                {offer.donor?.name} • {offer.donor?.blood_type}
                                                            </p>
                                                            <p className="text-sm text-slate-600">
                                                                {offer.donor?.phone} • {offer.donor?.city}
                                                            </p>
                                                            <p className="text-sm text-slate-600">
                                                                Disponible le {offer.availability_date}
                                                            </p>
                                                            {offer.message && <p className="text-sm text-slate-500">{offer.message}</p>}
                                                        </div>

                                                        {isAdmin && (
                                                            <Form action={`/admin/offers/${offer.id}/status`} method="patch" className="flex gap-2">
                                                                {({ processing }) => (
                                                                    <>
                                                                        <select
                                                                            name="status"
                                                                            defaultValue={offer.status}
                                                                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                                                        >
                                                                            {meta.offerStatuses.map((status) => (
                                                                                <option key={status} value={status}>
                                                                                    {status}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        <Button type="submit" disabled={processing}>
                                                                            Valider
                                                                        </Button>
                                                                    </>
                                                                )}
                                                            </Form>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title={isAdmin ? 'Offres recentes' : isDonor ? 'Mes propositions' : 'Retours des donneurs'}
                                    description="Historique des propositions de dons."
                                />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {donationOffers.length === 0 && <p className="text-sm text-slate-500">Aucune proposition enregistree.</p>}

                                {donationOffers.map((offer) => (
                                    <div key={offer.id} className="rounded-2xl border border-slate-200 p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="font-semibold text-slate-950">
                                                {offer.blood_request?.patient_name ?? 'Demande'}
                                            </p>
                                            <Badge variant={statusVariant(offer.status)}>{offer.status}</Badge>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-600">
                                            {offer.blood_request?.blood_type} • {offer.blood_request?.hospital}
                                        </p>
                                        {offer.donor && !isDonor && (
                                            <p className="mt-1 text-sm text-slate-500">
                                                Donneur: {offer.donor.name} • {offer.donor.phone}
                                            </p>
                                        )}
                                        <p className="mt-1 text-sm text-slate-500">
                                            Disponibilite: {offer.availability_date ?? 'Non precisee'}
                                        </p>
                                        {offer.message && <p className="mt-2 text-sm leading-6 text-slate-600">{offer.message}</p>}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {isAdmin && (
                            <Card>
                                <CardHeader>
                                    <SectionTitle
                                        title="Utilisateurs"
                                        description="Affectation rapide des roles et vue d ensemble."
                                    />
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {users.map((entry) => (
                                        <div key={entry.id} className="rounded-2xl border border-slate-200 p-4">
                                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                                <div>
                                                    <p className="font-semibold text-slate-950">{entry.name}</p>
                                                    <p className="text-sm text-slate-600">{entry.email}</p>
                                                    <p className="text-sm text-slate-500">
                                                        {entry.blood_type ?? 'N/A'} • {entry.city ?? 'Ville non renseignee'}
                                                    </p>
                                                </div>

                                                <Form action={`/admin/users/${entry.id}/role`} method="patch" className="flex gap-2">
                                                    {({ processing }) => (
                                                        <>
                                                            <select
                                                                name="role"
                                                                defaultValue={entry.role}
                                                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                                            >
                                                                {meta.roles.map((role) => (
                                                                    <option key={role} value={role}>
                                                                        {role}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <Button type="submit" disabled={processing} variant="outline">
                                                                Sauver
                                                            </Button>
                                                        </>
                                                    )}
                                                </Form>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

DashboardPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);
