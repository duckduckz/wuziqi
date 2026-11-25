import { useQuery } from '@tanstack/react-query';
import { HubConnectionState } from '@microsoft/signalr';

import type {
    NotificationListQuery,
} from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import {
    useConnectionStatus,
} from '@/features/realtime/hooks/useConnectionStatus';

import {
    notificationApi,
} from '@/lib/api/notificationsApi';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

export type NotificationPreviewFilter =
    | 'all'
    | 'unread';

export const NOTIFICATION_PREVIEW_SIZE = 10;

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

export function useNotificationPreview(
    filter: NotificationPreviewFilter,
    enabled: boolean = true
) {
    const { isRegistered } = useAuth();

    const connectionStatus =
        useConnectionStatus('user');

    const isRealtimeConnected =
        connectionStatus ===
        HubConnectionState.Connected;

    const filters: NotificationListQuery = {
        page: 1,
        pageSize: NOTIFICATION_PREVIEW_SIZE,
        unreadOnly: filter === 'unread',
    };

    return useQuery({
        queryKey:
            queryKeys.notifications.list(filters),

        queryFn: ({ signal }) =>
            notificationApi.getNotifications(
                filters,
                signal
            ),

        enabled:
            enabled && isRegistered,

        staleTime: 5_000,

        refetchOnMount: 'always',

        refetchOnWindowFocus: true,

        refetchInterval: isRealtimeConnected
            ? 15_000
            : 5_000,

        retry: retryQuery,
    });
}