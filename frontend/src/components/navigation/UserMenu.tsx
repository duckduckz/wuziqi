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

        queryFn: ({ signal }) =>
            playersApi.getMe(signal),

        enabled: Boolean(user?.id),

        staleTime: 60_000,
    });

    const displayName =
        profileQuery.data?.displayName ||
        user?.userName ||
        'Player';

    const avatarUrl =
        profileQuery.data?.avatarUrl || null;

    const isAdmin =
        user?.roles.includes('Admin') ?? false;

    useEffect(() => {
        if (!open) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            const target = event.target;

            if (
                target instanceof Node &&
                !containerRef.current?.contains(target)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener(
            'pointerdown',
            handlePointerDown
        );

        document.addEventListener(
            'keydown',
            handleKeyDown
        );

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

    function closeMenu() {
        setOpen(false);
    }

    return (
        <div
            ref={containerRef}
            className="relative shrink-0"
        >
            <button
                type="button"
                aria-label="Open user menu"
                aria-expanded={open}
                aria-controls="account-menu"
                onClick={() => {
                    setOpen((previous) => !previous);
                }}
                className="ink-user-menu__trigger"
            >
                <Avatar
                    name={displayName}
                    src={avatarUrl}
                    size="sm"
                />

                <span
                    className="
                        hidden max-w-32 truncate
                        text-sm font-semibold
                        xl:block
                    "
                >
                    {displayName}
                </span>

                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="hidden opacity-70 sm:block"
                />
            </button>

            {open && (
                <div
                    id="account-menu"
                    aria-label="Account options"
                    className="ink-user-menu__popup"
                >
                    <div
                        className="
                            border-b border-ink-panel-border
                            px-3 py-3
                        "
                    >
                        <p
                            className="
                                truncate font-semibold
                                text-ink-black
                            "
                        >
                            {displayName}
                        </p>

                        <p
                            className="
                                truncate text-xs
                                text-ink-panel-muted
                            "
                        >
                            {user?.email}
                        </p>
                    </div>

                    <div className="space-y-1 py-2">
                        <Link
                            to="/profile"
                            onClick={closeMenu}
                            className="ink-user-menu__item"
                        >
                            <UserRound size={17} />
                            My Profile
                        </Link>

                        <Link
                            to="/friends"
                            onClick={closeMenu}
                            className="ink-user-menu__item"
                        >
                            <Users size={17} />
                            Friends
                        </Link>

                        <Link
                            to="/settings"
                            onClick={closeMenu}
                            className="ink-user-menu__item"
                        >
                            <Settings size={17} />
                            Settings
                        </Link>

                        {isAdmin && (
                            <Link
                                to="/admin/reports"
                                onClick={closeMenu}
                                className="ink-user-menu__item"
                            >
                                <ShieldCheck size={17} />
                                Admin Reports
                            </Link>
                        )}
                    </div>

                    <div
                        className="
                            border-t border-ink-panel-border
                            pt-2
                        "
                    >
                        <button
                            type="button"
                            disabled={logout.isPending}
                            onClick={() => {
                                logout.mutate();
                            }}
                            className="
                                ink-user-menu__item
                                ink-user-menu__logout
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            <LogOut size={17} />

                            {logout.isPending
                                ? 'Logging out...'
                                : 'Log Out'}
                        </button>

                        {logout.isError && (
                            <p
                                role="alert"
                                className="
                                    px-3 py-2 text-xs
                                    text-ink-red
                                "
                            >
                                {toApiError(logout.error).message}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}