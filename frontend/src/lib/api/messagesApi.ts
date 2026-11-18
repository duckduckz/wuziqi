import type { UnreadCountResponse } from "@/types/api";
import { httpClient } from "./httpClient";

export const messagesApi = {
    async getUnreadCount(signal?: AbortSignal): Promise<UnreadCountResponse> {
        const response = await httpClient.get<UnreadCountResponse>(
            '/conversations/unread-count',
            {signal}
        );
        return response.data;
    },
};
