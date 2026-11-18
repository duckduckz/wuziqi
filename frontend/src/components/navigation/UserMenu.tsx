import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings, UserRound, Users, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/ui/Avatar';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';


export function UserMenu() {
    const { user } = useAuth();
    const logout = useLogout();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const profileQuery = useQuery({
        queryKey: queryKeys.players.profile(
            user?.id ?? 'current'
        ),

        queryFn: ({ signal }) => playersApi.getMe(signal),

        enabled: Boolean(user?.id),
        staleTime: 60_000,
    });

    const displayName = profileQuery.data?.displayName || user?.userName || 'Player';
    const avatarUrl = profileQuery.data?.avatarUrl || null;
    const isAdmin = user?.roles.includes('Admin') ?? false;

    useEffect(() => {
        if (!open) { return }

        function handlePointerDown(event: PointerEvent) {
            const target = event.target;

            if (
                target instanceof Node && !containerRef.current?.contains(target)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener('pointerdown',handlePointerDown);
        document.addEventListener('keydown',handleKeyDown);

        return () => {
            document.removeEventListener(
                'pointerdown',
                handlePointerDown
            );

            document.removeEventListener(
                'keydown',
                handleKeyDown
            );
        };
    }, [open]);

    const closeMenu = () => setOpen(false);

    const menuLinkClass = `
        flex items-center gap-3 rounded-lg
        px-3 py-2 text-sm text-slate-200
        hover:bg-slate-700/60 hover:text-white
    `;

    return (
        <div ref={containerRef} className="relative shrink-0">
            <button
                type="button"
                aria-label="Open user menu"
                aria-expanded={open}
                aria-controls="account-menu"
                onClick={() =>
                setOpen((previous) => !previous)
                }
                className="
                flex min-h-11 items-center gap-2
                rounded-xl border border-transparent
                px-1.5 text-white
                hover:border-cyan-400/40
                hover:bg-white/5
                "
            >
                <Avatar name={displayName} src={avatarUrl} size="sm" online />

                <span className="hidden max-w-36 truncate text-sm font-semibold xl:block">
                    {displayName}
                </span>

                <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
            </button>

            {open && (
                <div
                    id="account-menu"
                    aria-label="Account options"
                    className="
                        absolute top-full right-0 z-50
                        mt-3 w-64 rounded-xl
                        border border-cyan-400/30
                        bg-[#0b1933] p-2
                        shadow-2xl shadow-black/60
                    "
                >
                    <div className="border-b border-white/10 px-3 py-3">
                        <p className="truncate font-semibold text-white">
                            {displayName}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                            {user?.email}
                        </p>
                    </div>

                    <div className="space-y-1 py-2">
                        <Link to="/profile" onClick={closeMenu} className={menuLinkClass}>
                            <UserRound size={17} />
                                My Profile
                        </Link>

                        <Link to="/friends" onClick={closeMenu} className={menuLinkClass}>
                            <Users size={17} />
                                Friends
                        </Link>

                        <Link to="/settings" onClick={closeMenu} className={menuLinkClass}>
                            <Settings size={17} />
                                Settings
                        </Link>

                        {isAdmin && (
                            <Link to="/admin/reports" onClick={closeMenu} className={menuLinkClass}>
                                <ShieldCheck size={17} />
                                    Admin Reports
                            </Link>
                        )}
                    </div>

                    <div className="border-t border-white/10 pt-2">
                        <button
                            type="button"
                            disabled={logout.isPending}
                            onClick={() => logout.mutate()}
                            className="
                                flex w-full items-center gap-3
                                rounded-lg px-3 py-2
                                text-left text-sm text-rose-300
                                hover:bg-rose-500/10
                                disabled:opacity-50
                            "
                        >
                            <LogOut size={17} />

                            {logout.isPending ? 'Logging out...' : 'Log Out'}
                        </button>

                        {logout.isError && (
                            <p role="alert" className="px-3 py-2 text-xs text-rose-300">
                                {toApiError(logout.error).message}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}