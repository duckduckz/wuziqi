import { MessageCircle } from 'lucide-react';

import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { messagesApi } from '@/lib/api/messagesApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function MessageIndicator() {
    const { data, isError } = useQuery({
        queryKey: queryKeys.messages.unreadCount,
        queryFn: ({ signal }) => messagesApi.getUnreadCount(signal),

        staleTime: 15_000,
        refetchInterval: 30_000,
        refetchOnWindowFocus: true,
    });

    const UnreadCount = data?.unreadCount ?? 0;

    const countLabel = UnreadCount > 99 ? '99+' : String(UnreadCount);

    return (
        <Link
            to="/messages"
            aria-label={
                isError ? 'Messages, count unavailable' : UnreadCount > 0
                    ? `Messages, ${UnreadCount} unread`
                    : 'Messages'
            }
            title={isError ? 'Unable to load unread message count' : 'Private messages'}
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
            <MessageCircle size={21} aria-hidden="true" />

            {!isError && UnreadCount > 0 && (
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