import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#991b1b,#ef4444)] text-white shadow-[0_12px_30px_rgba(185,28,28,0.35)]">
                <AppLogoIcon className="size-6 fill-current" />
            </div>
            <div className="ml-2 grid flex-1 text-left">
                <span className="truncate text-sm font-semibold leading-tight">
                    BloodLink
                </span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                    Gestion de dons de sang
                </span>
            </div>
        </>
    );
}
