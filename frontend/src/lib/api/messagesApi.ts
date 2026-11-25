import type {
    Guid,
    Conversation,
    ConversationListQuery,
    CreateConversationResponse,
    PagedResult,
    PrivateMessage,
    MessageHistoryQuery,
    SendMessageRequest,
    UnreadCountResponse,
} from '@/types/api';

import { httpClient } from './httpClient';

export const messagesApi = {
    async createConversation(
        otherUserId: Guid
    ): Promise<CreateConversationResponse> {
        const response =
            await httpClient.post<CreateConversationResponse>(
                '/conversations',
                {
                    otherUserId,
                }
            );

        return response.data;
    },

    // retrieve paginated conversations.

    async getConversations(
        query: ConversationListQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<Conversation>> {
        const response =
            await httpClient.get<PagedResult<Conversation>>(
                '/conversations',
                {
                    params: query,
                    signal,
                }
            );

        return response.data;
    },

    // retrieve one conversation from the list.

    async getConversationDetails(
        conversationId: Guid,
        signal?: AbortSignal
    ): Promise<Conversation> {
        const response =
            await httpClient.get<Conversation>(
                `/conversations/${conversationId}`,
                { signal }
            );

        return response.data;
    },

    // retrieve unread private message count.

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

    // retrieve private message history.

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

    // send a new private message.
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

    // mark conversation messages as read.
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
