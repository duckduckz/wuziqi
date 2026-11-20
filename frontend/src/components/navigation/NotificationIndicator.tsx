import { Bell } from 'lucide-react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '@/lib/api/notificationsApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function NotificationIndicator() {
    const { data, isError } = useQuery({
        queryKey: queryKeys.notifications.unreadCount,

        queryFn: ({ signal }) => notificationApi.getUnreadCount(signal),

        staleTime: 15_000,
        refetchInterval: 30_000,
        refetchOnWindowFocus: true,
    });

    const unreadCount = data?.unreadCount ?? 0;

    const countLabel =
        unreadCount > 99 ? '99+' : String(unreadCount);
    
    return (
        <Link
            to="/notifications"
            aria-label={
                isError ? 'Notifications, count unavailable' : unreadCount > 0
                    ? `Notifications, ${unreadCount} unread` : 'Notifications'

            }
            title={
                isError ? 'Unable to load notification count' : 'Notifications'
            }
            className="
                ink-header__indicator
                relative inline-flex h-10 w-10
                shrink-0 items-center justify-center
                rounded-xl border border-white/10
                bg-slate-900/65 text-slate-200
                transition-colors
                hover:border-cyan-400/50
                hover:text-cyan-300            
            "
        >
            <Bell size={21} aria-hidden="true" />

            {!isError && unreadCount > 0 && (
                <span
                    aria-hidden="true"
                    className="
                        ink-header__count
                        absolute -top-2 -right-2
                        flex min-h-5 min-w-5 items-center
                        justify-center rounded-full
                        bg-rose-500 px-1 text-[11px]
                        font-bold text-white
                    "                
                >
                    {countLabel}

                </span>
            )}
        
        </Link>
    );
}