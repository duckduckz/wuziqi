import type {
    Guid,
    MessageHistoryQuery,
    RoomMessage,
    SendMessageRequest,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export const roomMessagesApi = {
    async getMessages(
        roomId: Guid,
        query: MessageHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<RoomMessage[]> {
        const response = await httpClient.get<RoomMessage[]>(
            `/rooms/${roomId}/messages`,
            {
                params: query,
                signal,
            }
        );

        return response.data;
    },

    async sendMessage(
        roomId: Guid,
        request: SendMessageRequest
    ): Promise<RoomMessage> {
        const response = await httpClient.post<RoomMessage>(
            `/rooms/${roomId}/messages`,
            request
        );

        return response.data;
    },
};
