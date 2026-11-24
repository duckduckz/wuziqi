import type {
    Guid,
    PrivateMessage,
    MessageHistoryQuery,
    SendMessageRequest,
    UnreadCountResponse,
} from '@/types/api';

import { httpClient } from './httpClient';

export const messagesApi = {
    async getUnreadCount(
        signal?: AbortSignal
    ): Promise<UnreadCountResponse> {
        const response =
            await httpClient.get<UnreadCountResponse>(
                '/conversations/unread-count',
                { signal }
            );

        return response.data;
    },

    async getPrivateMessages(
        conversationId: Guid,
        query: MessageHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<PrivateMessage[]> {
        const response =
            await httpClient.get<PrivateMessage[]>(
                `/conversations/${conversationId}/messages`,
                {
                    params: query,
                    signal,
                }
            );

        return response.data;
    },

    async sendPrivateMessage(
        conversationId: Guid,
        request: SendMessageRequest
    ): Promise<PrivateMessage> {
        const response =
            await httpClient.post<PrivateMessage>(
                `/conversations/${conversationId}/messages`,
                request
            );

        return response.data;
    },

    async markConversationRead(
        conversationId: Guid
    ): Promise<{ markedRead: number }> {
        const response =
            await httpClient.post<{
                markedRead: number;
            }>(
                `/conversations/${conversationId}/read`
            );

        return response.data;
    },
};
