import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Droplets, ShieldCheck, Users } from 'lucide-react';
import { dashboard, login, register } from '@/routes';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="BloodLink" />
            <div className="min-h-screen bg-[radial-gradient(circle_at_top,#fee2e2,transparent_42%),linear-gradient(180deg,#fff7f7,#fff)] text-slate-900">
                <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
                    <div>
                        <p className="text-lg font-black tracking-[0.2em] text-red-700 uppercase">
                            BloodLink
                        </p>
                        <p className="text-sm text-slate-600">
                            Coordination des dons de sang
                        </p>
                    </div>
                    <nav className="flex items-center gap-3 text-sm">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-full bg-red-600 px-5 py-2 font-medium text-white transition hover:bg-red-700"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-full px-4 py-2 font-medium text-slate-700 transition hover:bg-white"
                                >
                                    Connexion
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-full border border-red-200 bg-white px-5 py-2 font-medium text-red-700 transition hover:border-red-300 hover:bg-red-50"
                                    >
                                        Creer un compte
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:pb-24 lg:pt-12">
                    <section className="space-y-8">
                        <div className="space-y-6">
                            <span className="inline-flex rounded-full border border-red-200 bg-white/70 px-4 py-1 text-sm font-medium text-red-700">
                                Donneur, demandeur et administration dans un meme espace
                            </span>
                            <h1 className="max-w-3xl text-5xl font-black tracking-tight text-slate-950 md:text-6xl">
                                Repondre vite aux urgences sanguines avec une interface claire.
                            </h1>
                            <p className="max-w-2xl text-lg leading-8 text-slate-600">
                                BloodLink rapproche les donneurs de sang de ceux qui en ont besoin, au moment où ça compte le plus.
                                
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href={auth.user ? dashboard() : login()}
                                    className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
                                >
                                    {auth.user ? 'Acceder au tableau de bord' : 'Se connecter'}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                {canRegister && !auth.user && (
                                    <Link
                                        href={register()}
                                        className="rounded-full border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-900 transition hover:border-red-300 hover:text-red-700"
                                    >
                                        Commencer l inscription
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {[
                                {
                                    icon: Droplets,
                                    title: 'Demandes tracees',
                                    text: 'Suivi des besoins par groupe sanguin, urgence, hopital et date cible.',
                                },
                                {
                                    icon: Users,
                                    title: 'Roles separes',
                                    text: 'Chaque profil voit uniquement les outils utiles a son parcours.',
                                },
                                {
                                    icon: ShieldCheck,
                                    title: 'Supervision admin',
                                    text: 'Validation des demandes, suivi des propositions et coordination rapide.',
                                },
                            ].map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-sm backdrop-blur"
                                >
                                    <item.icon className="mb-4 h-8 w-8 text-red-600" />
                                    <h2 className="mb-2 text-lg font-bold text-slate-900">
                                        {item.title}
                                    </h2>
                                    <p className="text-sm leading-6 text-slate-600">
                                        {item.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-[2rem] border border-red-100 bg-slate-950 p-8 text-white shadow-[0_30px_80px_rgba(127,29,29,0.22)]">
                        <p className="text-sm font-semibold tracking-[0.25em] text-red-300 uppercase">
                            Parcours type
                        </p>
                        <div className="mt-8 space-y-6">
                            {[
                                'Le demandeur publie un besoin avec urgence, hopital et groupe sanguin.',
                                'Le donneur voit les demandes compatibles et envoie sa disponibilite.',
                                'L administrateur valide, suit et cloture les interventions.',
                            ].map((step, index) => (
                                <div
                                    key={step}
                                    className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/20 font-bold text-red-200">
                                        {index + 1}
                                    </div>
                                    <p className="text-sm leading-6 text-slate-200">
                                        {step}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 rounded-2xl bg-white/8 p-5">
                            <p className="text-sm text-slate-300">.</p>
                            <p className="mt-2 text-xl font-bold">
                                Donner votre sang c'est sauver une vie 
                            </p>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
