import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    CirclePlus,
    Droplets,
    HeartHandshake,
    LayoutGrid,
    Shield,
    UserCog,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import type { Auth, NavItem, NavSection } from '@/types';

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const role = auth.user?.role;

    const sections: NavSection[] = role === 'admin'
        ? [
            {
                title: 'Pilotage',
                items: [
                    { title: 'Vue generale', href: '/dashboard', icon: LayoutGrid },
                    { title: 'Utilisateurs', href: '/admin/users', icon: UserCog, startsWith: true },
                ],
            },
            {
                title: 'Suivi',
                items: [
                    { title: 'Demandes', href: '/dashboard', icon: Droplets, badge: 'Live' },
                    { title: 'Activite', href: '/dashboard', icon: Activity },
                ],
            },
        ]
        : role === 'donneur'
          ? [
                {
                    title: 'Espace donneur',
                    items: [
                        { title: 'Vue generale', href: '/dashboard', icon: LayoutGrid },
                        { title: 'Demandes compatibles', href: '/dashboard', icon: HeartHandshake, badge: 'ABO' },
                    ],
                },
                {
                    title: 'Mon suivi',
                    items: [
                        { title: 'Mes propositions', href: '/dashboard', icon: Droplets },
                    ],
                },
            ]
          : [
                {
                    title: 'Espace demandeur',
                    items: [
                        { title: 'Vue generale', href: '/dashboard', icon: LayoutGrid },
                        { title: 'Recherche donneurs', href: '/dashboard', icon: Users, badge: 'Smart' },
                    ],
                },
                {
                    title: 'Operations',
                    items: [
                        { title: 'Mes demandes', href: '/dashboard', icon: Droplets },
                    ],
                },
            ];

    const footerNavItems: NavItem[] = [
        { title: 'Accueil', href: '/', icon: HeartHandshake },
        { title: 'Profil', href: '/settings/profile', icon: Shield },
    ];

    return (
        <Sidebar collapsible="icon" variant="floating">
            <SidebarHeader className="gap-3 p-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="h-auto rounded-2xl bg-white/70 p-3 hover:bg-white">
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>

                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            variant="outline"
                            size="lg"
                            className="rounded-2xl border-red-100 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800"
                        >
                            <Link href={role === 'admin' ? '/admin/users' : '/dashboard'}>
                                <CirclePlus />
                                <span>{role === 'admin' ? 'Nouvel utilisateur' : 'Nouvelle action'}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator />

            <SidebarContent>
                <NavMain sections={sections} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
