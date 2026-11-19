import type {
    GameMessage,
    Guid,
    MessageHistoryQuery,
    SendMessageRequest,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export const gameChatApi = {
    async getMessages(
        gameId: Guid,
        query: MessageHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<GameMessage[]> {
        const response = await httpClient.get<GameMessage[]>(
            `/games/${gameId}/chat`,
            {
                params: query,
                signal,
            }
        );

        return response.data;
    },

    async sendMessage(
        gameId: Guid,
        request: SendMessageRequest
    ): Promise<GameMessage> {
        const response = await httpClient.post<GameMessage>(
            `/games/${gameId}/chat`,
            request
        );

        return response.data;
    },
};