
import { useState } from 'react';

import {Menu,X} from 'lucide-react';

import { Link } from 'react-router';

import { BrandLogo } from '@/components/branding/BrandLogo';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { cn } from '@/lib/utils/cn';

import { MainNavigation } from './MainNavigation';
import { GlobalSearch } from './GlobalSearch';
import { MessageIndicator } from './MessageIndicator';
import { NotificationIndicator } from './NotificationIndicator';
import { UserMenu } from './UserMenu';

interface HeaderProps {
    theme?: 'light' | 'dark';
}

export function Header({
    theme = 'light',
}: HeaderProps) {
    const [mobileOpen, setMobileOpen] = useState(false);

    const { isAuthenticated } = useAuth();

    return (
        <header
            data-ink-theme={theme}
            className={cn(
                'ink-ui ink-header',
                theme === 'dark'
                    ? 'ink-header--dark'
                    : 'ink-header--light'
            )}
        >
            <div className="ink-header__inner">
                <Link
                    to={
                        isAuthenticated
                            ? '/lobby'
                            : '/leaderboard'
                    }
                    aria-label="CloudBoard Arena home"
                    className="ink-header__logo"
                >
                    <BrandLogo appearance="ink" />
                </Link>

                {/* Desktop navigation */}
                <div
                    className="
                        ink-header__desktop-nav
                        hidden xl:block
                    "
                >
                    <MainNavigation />
                </div>

                {/* Header actions */}
                <div className="ink-header__tools">
                    <GlobalSearch />

                    {isAuthenticated ? (
                        <>
                            <div
                                className="
                                    hidden items-center gap-1
                                    sm:flex
                                "
                            >
                                <MessageIndicator />
                                <NotificationIndicator />
                            </div>

                            <UserMenu />
                        </>
                    ) : (
                        <Link
                            to="/login"
                            className="ink-header__login"
                        >
                            Log In
                        </Link>
                    )}

                    {/* Mobile navigation toggle */}
                    <button
                        type="button"
                        aria-label={
                            mobileOpen
                                ? 'Close navigation'
                                : 'Open navigation'
                        }
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-navigation"
                        onClick={() => {
                            setMobileOpen((previous) => !previous);
                        }}
                        className={cn(
                            'ink-header__mobile-toggle',
                            'xl:hidden'
                        )}
                    >
                        {mobileOpen ? (
                            <X
                                size={22}
                                aria-hidden="true"
                            />
                        ) : (
                            <Menu
                                size={22}
                                aria-hidden="true"
                            />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile navigation */}
            {mobileOpen && (
                <div
                    id="mobile-navigation"
                    className="
                        ink-header__mobile
                        xl:hidden
                    "
                >
                    <MainNavigation
                        vertical
                        label="Mobile navigation"
                        onNavigate={() => {
                            setMobileOpen(false);
                        }}
                    />

                    {isAuthenticated && (
                        <div
                            className="
                                mt-3 flex items-center gap-3
                                border-t border-current/10
                                pt-3 sm:hidden
                            "
                        >
                            <MessageIndicator />
                            <NotificationIndicator />

                            <span
                                className="
                                    text-xs opacity-70
                                "
                            >
                                Messages and notifications
                            </span>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}
