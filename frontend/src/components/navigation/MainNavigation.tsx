import {
    CirclePlay,
    House,
    Trophy,
    UsersRound,
} from 'lucide-react';

import { NavLink } from 'react-router';

import { cn } from '@/lib/utils/cn';

interface MainNavigationProps {
    vertical?: boolean;
    onNavigate?: () => void;
    label?: string;
}

const navigationItems = [
    {
        label: 'Lobby',
        to: '/lobby',
        icon: House,
    },
    {
        label: 'Play',
        to: '/play',
        icon: CirclePlay,
    },
    {
        label: 'Friends',
        to: '/friends',
        icon: UsersRound,
    },
    {
        label: 'Leaderboard',
        to: '/leaderboard',
        icon: Trophy,
    },
] as const;

export function MainNavigation({
    vertical = false,
    onNavigate,
    label = 'Main navigation',
}: MainNavigationProps) {
    return (
        <nav
            aria-label={label}
            className={cn(
                'ink-main-nav',
                'flex gap-2',
                vertical
                    ? 'ink-main-nav--vertical flex-col'
                    : 'items-center'
            )}
        >
            {navigationItems.map((item) => {
                const Icon = item.icon;

                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to !== '/play'}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            cn(
                                'ink-nav-link',
                                'inline-flex min-h-10 items-center',
                                'gap-2 rounded-full px-4',
                                'text-sm font-semibold',
                                'transition-colors',
                                'focus-visible:outline-2',
                                'focus-visible:outline-cyan-300',
                                isActive
                                    ? 'border border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                                vertical && 'w-full'
                            )
                        }
                    >
                        <Icon
                            size={19}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        <span>{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
