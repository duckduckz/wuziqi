import { Outlet, useLocation } from "react-router";
import { PageBackground } from "./PageBackground";
import { Header } from '@/components/navigation/Header';

function getBackgroundVariant(pathname: string) {
    if (
        pathname.startsWith('/rooms/') || pathname.startsWith('/games/') || pathname.startsWith('/ai/')
    ) {
        return 'game' as const;
    }

    if (pathname === '/leaderboard') {
        return 'leaderboard' as const
    }

    if (
        pathname === '/profile' ||
        pathname.startsWith('/players') ||
        pathname === '/settings'
    ){
        return 'profile' as const;
    }

    return 'lobby' as const
}

export function AppLayout() {
    const location = useLocation();

    const backgroundVariant = getBackgroundVariant(location.pathname);

    return (
        <PageBackground variant={backgroundVariant}>
            <div className="arena-content flex min-h-screen flex-col">
                <a
                    href="#main-content"
                    className="
                        sr-only rounded-lg bg-slate-950
                        px-4 py-2 text-white
                        focus:not-sr-only
                        focus:fixed focus:top-2 focus:left-2
                        focus:z-[100]                       
                    "
                >
                    Skip to main content

                </a>
                <Header />

                <main
                    id="main-content"
                    className="
                        mx-auto w-full max-w-[1600px]
                        flex-1 px-4 py-7
                        sm:px-6 sm:py-9                        
                    "
                >
                    <Outlet />

                </main>

            </div>
        </PageBackground>
    )
}