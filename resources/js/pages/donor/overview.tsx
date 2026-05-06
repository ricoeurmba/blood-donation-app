import { Form, Head } from '@inertiajs/react';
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
            blood_type?: string | null;
            is_available?: boolean;
        };
    };
    stats: Array<{ label: string; value: string | number }>;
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
    }>;
    donationOffers: Array<{
        id: string;
        status: string;
        message?: string | null;
        availability_date?: string | null;
        blood_request?: {
            patient_name: string;
            blood_type: string;
            hospital: string;
        } | null;
    }>;
    meta: {
        compatibility: Record<string, string[]>;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Espace donneur', href: dashboard() },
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

export default function DonorOverview({
    auth,
    stats,
    bloodRequests,
    donationOffers,
    meta,
}: PageProps) {
    const compatibleRecipients = auth.user.blood_type
        ? meta.compatibility[auth.user.blood_type] ?? []
        : [];

    return (
        <>
            <Head title="Espace donneur" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="rounded-[2rem] border border-red-100 bg-[radial-gradient(circle_at_top_right,#fecaca,transparent_28%),linear-gradient(135deg,#fff8f8,#ffffff)] p-6 shadow-sm">
                    <Badge variant="outline" className="border-red-200 text-red-700">
                        Donneur
                    </Badge>
                    <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
                        Bonjour {auth.user.name}
                    </h1>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                        Voici vos demandes compatibles, vos propositions deja envoyees et les
                        compatibilites de groupes sanguins liees a votre profil.
                    </p>

                    <div className="mt-6">
                        <MetricGrid stats={stats} />
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Demandes compatibles"
                                description="Demandes actuellement visibles selon votre groupe sanguin."
                            />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {bloodRequests.map((request) => (
                                <div key={request.id} className="rounded-2xl border border-slate-200 p-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold text-slate-950">
                                            {request.patient_name}
                                        </h3>
                                        <Badge>{request.blood_type}</Badge>
                                        <Badge variant={statusVariant(request.status)}>{request.status}</Badge>
                                        <Badge variant="outline">{request.urgency}</Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {request.units_needed} poches | {request.hospital}, {request.city}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Besoin pour le {request.needed_on} | Contact {request.contact_phone}
                                    </p>
                                    {request.notes && (
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {request.notes}
                                        </p>
                                    )}

                                    {request.status !== 'fulfilled' && request.status !== 'cancelled' && (
                                        <Form
                                            action="/donation-offers"
                                            method="post"
                                            className="mt-4 grid gap-3 rounded-2xl border border-red-100 bg-red-50/50 p-4"
                                        >
                                            {({ processing }) => (
                                                <>
                                                    <input type="hidden" name="blood_request_id" value={request.id} />
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`availability-${request.id}`}>
                                                            Date de disponibilite
                                                        </Label>
                                                        <Input
                                                            id={`availability-${request.id}`}
                                                            name="availability_date"
                                                            type="date"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor={`message-${request.id}`}>
                                                            Message
                                                        </Label>
                                                        <textarea
                                                            id={`message-${request.id}`}
                                                            name="message"
                                                            className="border-input bg-background min-h-20 rounded-md border px-3 py-2 text-sm"
                                                            placeholder="Ex: disponible demain matin."
                                                        />
                                                    </div>
                                                    <Button type="submit" disabled={processing}>
                                                        Envoyer ma proposition
                                                    </Button>
                                                </>
                                            )}
                                        </Form>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title="Compatibilite donneur"
                                    description="Receveurs pour lesquels votre groupe peut donner."
                                />
                            </CardHeader>
                            <CardContent>
                                <p className="mb-3 text-sm text-slate-600">
                                    Votre groupe: <span className="font-semibold">{auth.user.blood_type ?? 'N/A'}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {compatibleRecipients.map((type) => (
                                        <Badge key={type}>{type}</Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title="Mes propositions"
                                    description="Historique de vos offres de don."
                                />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {donationOffers.map((offer) => (
                                    <div key={offer.id} className="rounded-2xl border border-slate-200 p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="font-semibold text-slate-950">
                                                {offer.blood_request?.patient_name ?? 'Demande'}
                                            </p>
                                            <Badge variant={statusVariant(offer.status)}>{offer.status}</Badge>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-600">
                                            {offer.blood_request?.blood_type} | {offer.blood_request?.hospital}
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
            </div>
        </>
    );
}

DonorOverview.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);
