import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { HubConnectionState } from '@microsoft/signalr';

import type { ConversationListQuery } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useConnectionStatus } from '@/features/realtime/hooks/useConnectionStatus';
import { messagesApi } from '@/lib/api/messagesApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useConversations(
    pagination: ConversationListQuery
) {
    const { isRegistered } = useAuth();

    const connectionStatus =
        useConnectionStatus('user');

    const isRealtimeConnected =
        connectionStatus ===
        HubConnectionState.Connected;

    return useQuery({
        queryKey:
            queryKeys.messages.conversations(
                pagination
            ),

        queryFn: ({ signal }) =>
            messagesApi.getConversations(
                pagination,
                signal
            ),

        enabled: isRegistered,

        placeholderData: keepPreviousData,

        staleTime: 5_000,

        refetchInterval: isRealtimeConnected
            ? 15_000
            : 5_000,

        refetchOnWindowFocus: true,

        retry: 1,
    });
}