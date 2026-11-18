import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { MainNavigation } from './MainNavigation';
import { GlobalSearch } from './GlobalSearch';
import { MessageIndicator } from './MessageIndicator';
import { NotificationIndicator } from './NotificationIndicator';
import { UserMenu } from './UserMenu';

export function Header() {
    const [mobileOpen, setMobileOpen] = useState(false);

    const { isAuthenticated } = useAuth();

    return (
        <header
            className="
                sticky top-0 z-40
                border-b border-cyan-400/20
                bg-[#071329]/95
                shadow-lg shadow-black/10
                backdrop-blur-xl
            "
        >
            <div
                className="
                mx-auto flex min-h-[76px]
                w-full max-w-[1600px]
                items-center justify-between
                gap-3 px-4 sm:px-6
                "
            >
                {/* Brand */}
                <Link
                    to={isAuthenticated ? '/lobby' : '/leaderboard'}
                    aria-label="CloudBoard Arena home"
                    className="shrink-0"
                >
                    <BrandLogo variant="compact" />
                </Link>

                {/* Desktop navigation */}
                <div className="hidden lg:block">
                    <MainNavigation />
                </div>

                {/* Header tools */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <GlobalSearch />

                    {isAuthenticated ? (
                        <>
                            <div className="hidden items-center gap-2 sm:flex">
                                <MessageIndicator />
                                <NotificationIndicator />
                            </div>
                            <UserMenu />
                        </>
                    ) : (
                        <Link
                            to="/login"
                            className="
                                inline-flex min-h-10
                                items-center rounded-xl
                                bg-cyan-400 px-4
                                text-sm font-semibold
                                text-slate-950
                                hover:bg-cyan-300
                            "
                        >
                            Log In
                        </Link>
                    )}

                    {/* mobile navigation toggle */}
                    <button
                        type="button"
                        aria-label={
                        mobileOpen
                            ? 'Close navigation'
                            : 'Open navigation'
                        }
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-navigation"
                        onClick={() => setMobileOpen((previous) => !previous)}
                        className="
                            inline-flex h-10 w-10
                            items-center justify-center
                            rounded-xl border border-white/15
                            text-slate-200
                            hover:bg-white/10
                            lg:hidden
                        "
                    >
                        {mobileOpen ? (<X size={22} />) : (
                            <Menu size={22} />
                        )}
                    </button>
                </div>
            </div>

            {/* mobile navigation */}
            {mobileOpen && (
                <div
                    id="mobile-navigation"
                    className="
                        border-t border-white/10
                        px-4 py-3 lg:hidden
                    "
                >
                    <MainNavigation
                        vertical
                        label="Mobile navigation"
                        onNavigate={() => setMobileOpen(false)
                        }
                    />

                    {isAuthenticated && (
                        <div
                            className="
                                mt-3 flex items-center gap-3
                                border-t border-white/10
                                pt-3 sm:hidden
                            "
                        >
                            <MessageIndicator />
                            <NotificationIndicator />

                            <span className="text-xs text-slate-400">
                                Messages and notifications
                            </span> 
                        </div>
                        
                    )}
                </div>
            )}
        </header>
    );
}
