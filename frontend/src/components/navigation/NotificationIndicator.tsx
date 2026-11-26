import {
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { Bell } from 'lucide-react';
import { useLocation } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { NotificationDropdown } from '@/features/notifications/components/NotificationDropdown';
import { notificationApi } from '@/lib/api/notificationsApi';
import { queryKeys } from '@/lib/api/queryKeys';

interface NotificationTriggerProps {
    unreadCount?: number;

    isError: boolean;
}

function NotificationTrigger({
    unreadCount,
    isError,
}: NotificationTriggerProps) {
    const popupId = useId();

    const [open, setOpen] =
        useState(false);

    const containerRef =
        useRef<HTMLDivElement>(null);

    const triggerRef =
        useRef<HTMLButtonElement>(null);

    const count =
        unreadCount ?? 0;

    const countLabel =
        count > 99
            ? '99+'
            : String(count);

    const accessibleLabel = isError
        ? 'Notifications, count unavailable'
        : count > 0
            ? `Notifications, ${count} unread`
            : 'Notifications';

    useEffect(() => {
        if (!open) {
            return;
        }

        function handlePointerDown(
            event: PointerEvent
        ): void {
            if (
                event.target instanceof Node &&
                !containerRef.current?.contains(
                    event.target
                )
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(
            event: KeyboardEvent
        ): void {
            if (event.key !== 'Escape') {
                return;
            }

            setOpen(false);

            triggerRef.current?.focus();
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

    function closeDropdown(): void {
        setOpen(false);
    }

    return (
        <div
            ref={containerRef}
            className="ink-notification-trigger"
            onBlur={(event) => {
                if (
                    event.relatedTarget instanceof Node &&
                    !event.currentTarget.contains(
                        event.relatedTarget
                    )
                ) {
                    closeDropdown();
                }
            }}
        >
            <button
                ref={triggerRef}
                type="button"
                className="
                    ink-header__indicator
                    ink-notification-trigger__button
                    relative
                    shrink-0
                "
                aria-label={accessibleLabel}
                aria-expanded={open}
                aria-controls={
                    open ? popupId : undefined
                }
                data-open={open}
                title={
                    isError
                        ? 'Unable to load notification count'
                        : 'Notifications'
                }
                onClick={() => {
                    setOpen(previous => !previous);
                }}
            >
                <Bell
                    size={21}
                    aria-hidden="true"
                />

                {!isError && count > 0 && (
                    <span
                        aria-hidden="true"
                        className="
                            ink-header__count
                            absolute
                            -top-2
                            -right-2
                        "
                    >
                        {countLabel}
                    </span>
                )}
            </button>

            {open && (
                <NotificationDropdown
                    id={popupId}
                    unreadCount={
                        isError
                            ? undefined
                            : unreadCount
                    }
                    onClose={closeDropdown}
                />
            )}
        </div>
    );
}

export function NotificationIndicator() {
    const location = useLocation();

    const {
        user,
        isRegistered,
    } = useAuth();

    const { data, isError } = useQuery({
        queryKey:
            queryKeys.notifications.unreadCount,

        queryFn: ({ signal }) =>
            notificationApi.getUnreadCount(
                signal
            ),

        enabled: isRegistered,

        staleTime: 15_000,

        refetchInterval: 30_000,

        refetchOnWindowFocus: true,
    });

    if (!isRegistered) {
        return null;
    }

    return (
        <NotificationTrigger
            key={`${user?.id}:${location.key}`}
            unreadCount={data?.unreadCount}
            isError={isError}
        />
    );
}
