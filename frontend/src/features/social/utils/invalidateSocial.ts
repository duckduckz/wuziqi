import type { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/api/queryKeys';

export async function invalidateSocial(
    queryClient: QueryClient
): Promise<void> {
    await Promise.all([
        queryClient.invalidateQueries({
            queryKey: queryKeys.social.friends,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.social.receivedRequests,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.social.sentRequests,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.social.blockedUsers,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.social.friendsPresence,
        }),

        queryClient.invalidateQueries({
            queryKey: ['players', 'online'],
        }),

        queryClient.invalidateQueries({
            queryKey: ['messages', 'conversations'],
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.messages.unreadCount,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.notifications.all,
        }),

        queryClient.invalidateQueries({
            queryKey: queryKeys.notifications.unreadCount,
        }),
    ]);
}
