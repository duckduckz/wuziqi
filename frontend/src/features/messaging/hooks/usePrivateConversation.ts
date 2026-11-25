import {
    useEffect,
    useMemo,
    useRef,
} from 'react';

import {
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { HubConnectionState } from '@microsoft/signalr';
import type { Guid, PrivateMessage } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useConnectionStatus } from '@/features/realtime/hooks/useConnectionStatus';
import { messagesApi } from '@/lib/api/messagesApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { useWindowActive } from './useWindowActive';

import { getAllMessages, insertPrivateMessage, type PrivateMessagePages } from '../utils/messageCache';

export const PRIVATE_MESSAGE_PAGE_SIZE = 50;

export const PRIVATE_MESSAGE_MAX_LENGTH = 2000;

function retryQuery(
    failureCount: number,
    error: unknown
): boolean {
    const status =
        toApiError(error).status;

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

export function usePrivateConversation(
    conversationId: Guid
) {
    const queryClient = useQueryClient();

    const {
        user,
        isRegistered,
    } = useAuth();

    const userId = user?.id;

    const windowActive =
        useWindowActive();

    const connectionStatus =
        useConnectionStatus('user');

    const isRealtimeConnected =
        connectionStatus ===
        HubConnectionState.Connected;

    const enabled =
        isRegistered &&
        Boolean(userId) &&
        Boolean(conversationId);

    const historyKey =
        queryKeys.messages.privateHistory(
            conversationId,
            PRIVATE_MESSAGE_PAGE_SIZE
        );

    const detailsKey =
        queryKeys.messages.conversationDetails(
            conversationId
        );

    const pollingInterval =
        isRealtimeConnected
            ? 15_000
            : 5_000;

    const conversationQuery = useQuery({
        queryKey: detailsKey,

        queryFn: ({ signal }) =>
            messagesApi.getConversationDetails(
                conversationId,
                signal
            ),

        enabled,

        staleTime: 5_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    // private message history.backend returns newest messages first.

    const historyQuery = useInfiniteQuery<
        PrivateMessage[],
        Error,
        PrivateMessagePages,
        typeof historyKey,
        string | null
    >({
        queryKey: historyKey,

        initialPageParam: null,

        queryFn: ({ pageParam, signal }) =>
            messagesApi.getPrivateMessages(
                conversationId,
                {
                    take: PRIVATE_MESSAGE_PAGE_SIZE,

                    ...(pageParam
                        ? { before: pageParam }
                        : {}),
                },
                signal
            ),

        getNextPageParam: (lastPage) => {
            if (
                lastPage.length <
                PRIVATE_MESSAGE_PAGE_SIZE
            ) {
                return undefined;
            }

            const oldest =
                lastPage[lastPage.length - 1];

            return oldest?.createdAt;
        },

        enabled:
            enabled &&
            conversationQuery.isSuccess,

        staleTime: 3_000,

        refetchInterval: pollingInterval,

        refetchOnWindowFocus: true,

        retry: retryQuery,
    });

    const messages = useMemo(
        () => getAllMessages(historyQuery.data),
        [historyQuery.data]
    );


    function sessionStillCurrent(): boolean {
        return (
            Boolean(userId) &&
            useAuthStore.getState().user?.id ===
                userId
        );
    }

    async function invalidateConversation(): Promise<void> {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'conversation',
                    conversationId,
                ],
            }),

            queryClient.invalidateQueries({
                queryKey: detailsKey,
            }),

            queryClient.invalidateQueries({
                queryKey: [
                    'messages',
                    'conversations',
                ],
            }),

            queryClient.invalidateQueries({
                queryKey:
                    queryKeys.messages.unreadCount,
            }),
        ]);
    }

    // Send a message.
    // Update the cache from the successful POST result.

    const sendMessage = useMutation({
        mutationFn: (content: string) =>
            messagesApi.sendPrivateMessage(
                conversationId,
                { content }
            ),

        // Do not automatically repeat a POST.
        // A failed response does not prove that
        // the server failed to save the message.
        retry: false,

        onSuccess: async (message) => {
            if (!sessionStillCurrent()) {
                return;
            }

            await queryClient.cancelQueries({
                queryKey: historyKey,
                exact: true,
            });

            if (!sessionStillCurrent()) {
                return;
            }

            queryClient.setQueryData<
                PrivateMessagePages
            >(
                historyKey,
                (current) =>
                    insertPrivateMessage(
                        current,
                        message
                    )
            );

            await invalidateConversation();
        },

        onError: async (error) => {
            if (!sessionStillCurrent()) {
                return;
            }

            const apiError =
                toApiError(error);

            if (
                apiError.code === 'USER_BLOCKED' ||
                apiError.status === 403 ||
                apiError.status === null
            ) {
                await invalidateConversation();
            }
        },
    });

    // Mark the active conversation as read.

    const markRead = useMutation({
        mutationFn: () =>
            messagesApi.markConversationRead(
                conversationId
            ),

        retry: false,

        onSuccess: async () => {
            if (!sessionStillCurrent()) {
                return;
            }

            await invalidateConversation();
        },
    });

    const unreadMessageIds = messages
        .filter(message =>
            message.senderUserId !== userId &&
            message.readAt === null)
        .map(message => message.id);

    const unreadCount =
        conversationQuery.data?.unreadCount ?? 0;

    const hasUnreadMessages =
        unreadCount > 0 ||
        unreadMessageIds.length > 0;

    const newestMessageId =
        messages[messages.length - 1]?.id ??
        '';

    // Use a stable signature instead of the entire
    // messages array as an effect dependency.

    const unreadSignature = [
        conversationId,
        unreadCount,
        newestMessageId,
        unreadMessageIds.join(','),
    ].join(':');

    const lastReadAttempt =
        useRef<string | null>(null);

    const {
        mutate: markReadMutate,
        isPending: markingRead,
    } = markRead;

    const canMarkRead =
        enabled &&
        windowActive &&
        conversationQuery.isSuccess &&
        historyQuery.isSuccess &&
        hasUnreadMessages &&
        !conversationQuery.isError &&
        !historyQuery.isError;

    useEffect(() => {
        if (!hasUnreadMessages) {
            lastReadAttempt.current = null;
            return;
        }

        if (
            !canMarkRead ||
            markingRead ||
            lastReadAttempt.current ===
                unreadSignature
        ) {
            return;
        }

        lastReadAttempt.current =
            unreadSignature;

        markReadMutate();
    }, [
        canMarkRead,
        hasUnreadMessages,
        markingRead,
        markReadMutate,
        unreadSignature,
    ]);

    function retryMarkRead(): void {
        if (
            !canMarkRead ||
            markRead.isPending
        ) {
            return;
        }

        lastReadAttempt.current =
            unreadSignature;

        markRead.mutate();
    }

    return {
        userId,

        conversation:
            conversationQuery.data,

        conversationQuery,

        historyQuery,

        messages,

        sendMessage,

        markRead,

        retryMarkRead,

        hasUnreadMessages,

        isRealtimeConnected,

        isBlocked:
            conversationQuery.data?.isBlocked ??
            false,
    };
}