import { Form, Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MetricGrid } from '@/components/dashboard/metric-grid';
import { SectionTitle } from '@/components/dashboard/section-title';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type PageProps = {
    auth: {
        user: {
            name: string;
        };
    };
    stats: Array<{ label: string; value: string | number }>;
    donorSearch: {
        blood_type: string;
        city: string;
        available_only: boolean;
    };
    matchingDonors: Array<{
        id: string;
        name: string;
        email: string;
        blood_type?: string | null;
        phone?: string | null;
        city?: string | null;
        is_available?: boolean;
        last_donation_at?: string | null;
        compatible_for?: boolean | null;
    }>;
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
    meta: {
        bloodTypes: string[];
        compatibility: Record<string, string[]>;
        urgencies: string[];
        requestStatuses: string[];
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Espace demandeur', href: dashboard() },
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

export default function RequesterOverview({
    auth,
    stats,
    donorSearch,
    matchingDonors,
    bloodRequests,
    donationOffers,
    meta,
}: PageProps) {
    const compatibleTypes = donorSearch.blood_type
        ? meta.compatibility[donorSearch.blood_type] ?? []
        : [];

    return (
        <>
            <Head title="Espace demandeur" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="rounded-[2rem] border border-red-100 bg-[radial-gradient(circle_at_top_right,#fecaca,transparent_28%),linear-gradient(135deg,#fff8f8,#ffffff)] p-6 shadow-sm">
                    <Badge variant="outline" className="border-red-200 text-red-700">
                        Demandeur
                    </Badge>
                    <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
                        Tableau de bord de {auth.user.name}
                    </h1>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Publiez vos besoins, recherchez des donneurs compatibles et suivez les
                        offres recueillies depuis un seul espace.
                    </p>

                    <div className="mt-6">
                        <MetricGrid stats={stats} />
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="border-red-100">
                        <CardHeader>
                            <SectionTitle
                                title="Nouvelle demande de sang"
                                description="Remplissez les informations cles pour lancer une nouvelle demande."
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

                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Recherche de donneurs"
                                description="Filtrez les donneurs selon le groupe compatible, la ville et la disponibilite."
                            />
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <Form action="/dashboard" method="get" className="grid gap-4">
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
                                        <label className="flex h-10 items-center gap-2 rounded-md border px-3 text-sm">
                                            <input
                                                type="checkbox"
                                                name="available_only"
                                                value="1"
                                                defaultChecked={donorSearch.available_only}
                                            />
                                            Disponibles seulement
                                        </label>
                                        <div className="flex gap-2">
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

                            <div className="space-y-3">
                                {matchingDonors.map((donor) => (
                                    <div key={donor.id} className="rounded-2xl border border-slate-200 p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-slate-950">{donor.name}</p>
                                                <p className="text-sm text-slate-600">
                                                    {donor.city ?? 'Ville non renseignee'} | {donor.phone ?? 'Telephone non renseigne'}
                                                </p>
                                            </div>
                                            <Badge variant={donor.is_available ? 'default' : 'secondary'}>
                                                {donor.is_available ? 'Disponible' : 'Indisponible'}
                                            </Badge>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-500">
                                            {donor.blood_type ?? 'N/A'} | {donor.email}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Mes demandes"
                                description="Suivi detaille de vos demandes et des offres associees."
                            />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {bloodRequests.map((request) => (
                                <div key={request.id} className="rounded-2xl border border-slate-200 p-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold text-slate-950">{request.patient_name}</h3>
                                        <Badge>{request.blood_type}</Badge>
                                        <Badge variant={statusVariant(request.status)}>{request.status}</Badge>
                                        <Badge variant="outline">{request.urgency}</Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {request.units_needed} poches | {request.hospital}, {request.city}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {request.offers_count} offre(s) recue(s) | Besoin pour le {request.needed_on}
                                    </p>
                                    {request.notes && (
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {request.notes}
                                        </p>
                                    )}

                                    {['pending', 'approved'].includes(request.status) && (
                                        <div className="mt-4 flex gap-2">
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

                                    {request.offers.length > 0 && (
                                        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                                            {request.offers.map((offer) => (
                                                <div key={offer.id} className="rounded-xl bg-slate-50 p-3">
                                                    <p className="font-semibold text-slate-900">
                                                        {offer.donor?.name} | {offer.donor?.blood_type}
                                                    </p>
                                                    <p className="mt-1 text-sm text-slate-600">
                                                        {offer.donor?.phone} | {offer.donor?.city}
                                                    </p>
                                                    <p className="mt-1 text-sm text-slate-500">
                                                        Disponible le {offer.availability_date}
                                                    </p>
                                                    {offer.message && (
                                                        <p className="mt-1 text-sm text-slate-600">
                                                            {offer.message}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Retours des donneurs"
                                description="Resume des dernieres propositions recues."
                            />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {donationOffers.map((offer) => (
                                <div key={offer.id} className="rounded-2xl border border-slate-200 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="font-semibold text-slate-950">
                                            {offer.donor?.name ?? 'Donneur'}
                                        </p>
                                        <Badge variant={statusVariant(offer.status)}>{offer.status}</Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {offer.blood_request?.patient_name} | {offer.blood_request?.hospital}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Disponible le {offer.availability_date ?? 'Non precise'}
                                    </p>
                                    {offer.message && (
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {offer.message}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

RequesterOverview.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);
