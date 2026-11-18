import type { UnreadCountResponse } from "@/types/api";
import { httpClient } from "./httpClient";

export const notificationApi = {
    async getUnreadCount(signal?: AbortSignal): Promise<UnreadCountResponse> {
        const response = await httpClient.get<UnreadCountResponse>(
            '/notifications/unread-count',
            {signal}
        );
        return response.data;
    },
};