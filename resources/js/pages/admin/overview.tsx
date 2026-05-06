import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Droplets, Search, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
    bloodRequests: Array<{
        id: string;
        patient_name: string;
        blood_type: string;
        hospital: string;
        city: string;
        urgency: string;
        status: string;
        offers_count: number;
    }>;
    donationOffers: Array<{
        id: string;
        status: string;
        availability_date?: string | null;
        donor?: {
            name: string;
            blood_type?: string | null;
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
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Espace admin', href: dashboard() },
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

export default function AdminOverview({
    auth,
    stats,
    bloodRequests,
    donationOffers,
    users,
}: PageProps) {
    return (
        <>
            <Head title="Administration" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="rounded-[2rem] border border-red-100 bg-[radial-gradient(circle_at_top_right,#fecaca,transparent_28%),linear-gradient(135deg,#fff8f8,#ffffff)] p-6 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="space-y-3">
                            <Badge variant="outline" className="border-red-200 text-red-700">
                                Administration
                            </Badge>
                            <div>
                                <h1 className="text-3xl font-black tracking-tight text-slate-950">
                                    Centre de pilotage
                                </h1>
                                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                                    Bonjour {auth.user.name}. Cet espace centralise les statistiques,
                                    les urgences en cours, le suivi des offres et l&apos;acces rapide a la
                                    gestion des utilisateurs.
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/admin/users"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Gerer les utilisateurs
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6">
                        <MetricGrid stats={stats} />
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <Card>
                        <CardHeader>
                            <SectionTitle
                                title="Demandes prioritaires"
                                description="Vue d'ensemble des besoins a traiter rapidement."
                            />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {bloodRequests.length === 0 && (
                                <p className="text-sm text-slate-500">
                                    Aucune demande recente.
                                </p>
                            )}

                            {bloodRequests.map((request) => (
                                <div key={request.id} className="rounded-2xl border border-slate-200 p-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold text-slate-950">
                                            {request.patient_name}
                                        </h3>
                                        <Badge>{request.blood_type}</Badge>
                                        <Badge variant={statusVariant(request.status)}>
                                            {request.status}
                                        </Badge>
                                        <Badge variant="outline">{request.urgency}</Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {request.hospital}, {request.city}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {request.offers_count} proposition(s) enregistree(s)
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title="Modules actifs"
                                    description="Acces rapide aux espaces les plus consultes."
                                />
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {[
                                    {
                                        title: 'Utilisateurs',
                                        text: 'Ajouter, modifier et supprimer des profils.',
                                        icon: Users,
                                        href: '/admin/users',
                                    },
                                    {
                                        title: 'Demandes',
                                        text: 'Suivre les demandes critiques et cloturees.',
                                        icon: Droplets,
                                        href: '/dashboard',
                                    },
                                    {
                                        title: 'Recherche donneurs',
                                        text: 'Trouver rapidement des profils compatibles.',
                                        icon: Search,
                                        href: '/dashboard',
                                    },
                                ].map((module) => (
                                    <Link
                                        key={module.title}
                                        href={module.href}
                                        className="rounded-2xl border border-slate-200 p-4 transition hover:border-red-200 hover:bg-red-50/40"
                                    >
                                        <module.icon className="mb-3 h-5 w-5 text-red-600" />
                                        <p className="font-semibold text-slate-950">{module.title}</p>
                                        <p className="mt-1 text-sm text-slate-600">{module.text}</p>
                                    </Link>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title="Utilisateurs recents"
                                    description="Apercu rapide avant d'ouvrir la gestion complete."
                                />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {users.map((entry) => (
                                    <div key={entry.id} className="rounded-2xl border border-slate-200 p-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-slate-950">{entry.name}</p>
                                                <p className="text-sm text-slate-600">{entry.email}</p>
                                            </div>
                                            <Badge variant="outline">{entry.role}</Badge>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-500">
                                            {entry.blood_type ?? 'N/A'} | {entry.city ?? 'Ville non renseignee'}
                                        </p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <SectionTitle
                                    title="Offres recentes"
                                    description="Dernieres propositions recues par la plateforme."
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
                                            {offer.donor?.blood_type ?? 'N/A'} | Disponible le {offer.availability_date ?? 'Non precise'}
                                        </p>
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

AdminOverview.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);
