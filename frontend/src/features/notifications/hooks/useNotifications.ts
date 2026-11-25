import { useQuery } from '@tanstack/react-query';
import { HubConnectionState } from '@microsoft/signalr';

import type { NotificationListQuery } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useConnectionStatus } from '@/features/realtime/hooks/useConnectionStatus';
import { socialApi } from '@/features/social/api/socialApi';
import { invitesApi } from '@/features/rooms/api/invitesApi';
import { notificationApi } from '@/lib/api/notificationsApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

function retryQuery(
    failureCount: number,
    error: unknown
): boolean {
    const status = toApiError(error).status;

    if (
        status === 401 ||
        status === 403 ||
        status === 404 ||
        status === 429
    ) {
        return false;
    }

    return failureCount < 1;
}

export function useNotifications(
    filters: NotificationListQuery
) {
    const { isRegistered } = useAuth();

    const connectionStatus =
        useConnectionStatus('user');

    const isRealtimeConnected =
        connectionStatus ===
        HubConnectionState.Connected;

    const pollingInterval =
        isRealtimeConnected
            ? 15_000
            : 5_000;

    const notificationsQuery = useQuery({
        queryKey:
            queryKeys.notifications.list(filters),

        queryFn: ({ signal }) =>
            notificationApi.getNotifications(
                filters,
                signal
            ),

        enabled: isRegistered,

        staleTime: 5_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    const unreadQuery = useQuery({
        queryKey:
            queryKeys.notifications.unreadCount,

        queryFn: ({ signal }) =>
            notificationApi.getUnreadCount(signal),

        enabled: isRegistered,

        staleTime: 5_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    const receivedRequestsQuery = useQuery({
        queryKey:
            queryKeys.social.receivedRequests,

        queryFn: ({ signal }) =>
            socialApi.getReceivedRequests(signal),

        enabled: isRegistered,

        staleTime: 5_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    const receivedInvitesQuery = useQuery({
        queryKey:
            queryKeys.invites.received,

        queryFn: ({ signal }) =>
            invitesApi.getReceivedInvites(signal),

        enabled: isRegistered,

        staleTime: 5_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    function refresh(): void {
        if (!isRegistered) {
            return;
        }

        void notificationsQuery.refetch();
        void unreadQuery.refetch();
        void receivedRequestsQuery.refetch();
        void receivedInvitesQuery.refetch();
    }

    return {
        notificationsQuery,
        unreadQuery,
        receivedRequestsQuery,
        receivedInvitesQuery,

        isRealtimeConnected,

        refresh,

        isRefreshing:
            notificationsQuery.isFetching ||
            unreadQuery.isFetching ||
            receivedRequestsQuery.isFetching ||
            receivedInvitesQuery.isFetching,
    };
}