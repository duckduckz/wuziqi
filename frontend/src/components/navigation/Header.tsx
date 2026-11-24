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
    const { isRegistered } = useAuth();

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
                    to="/lobby"
                    aria-label="CloudBoard Arena home"
                    className="ink-header__logo"
                >
                    <BrandLogo appearance="ink" />
                </Link>

                {/* desktop navigation */}
                <div
                    className="
                        ink-header__desktop-nav
                        hidden xl:block
                    "
                >
                    <MainNavigation />
                </div>

                {/* right side actions */}
                <div className="ink-header__tools">
                    {isRegistered && (
                        <>
                            <GlobalSearch />

                            <div
                                className="
                                    hidden items-center gap-1
                                    sm:flex
                                "
                            >
                                <MessageIndicator />
                                <NotificationIndicator />
                            </div>
                        </>
                    )}

                    {/* always show the account menu */}
                    <UserMenu />
                </div>
            </div>

            {/* navigation for smaller viewports */}
            <div
                className="
                    ink-header__compact-nav
                    xl:hidden
                "
            >
                <MainNavigation
                    label="Mobile navigation"
                />
            </div>
        </header>
    );
}
