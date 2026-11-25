import type {
    Guid,
    Notification,
    NotificationListQuery,
    PagedResult,
    UnreadCountResponse,
} from '@/types/api';

import { httpClient } from './httpClient';

export const notificationApi = {
    async getNotifications(
        filters: NotificationListQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<Notification>> {
        const response =
            await httpClient.get<PagedResult<Notification>>(
                '/notifications',
                {
                    params: filters,
                    signal,
                }
            );

        return response.data;
    },

    async getUnreadCount(
        signal?: AbortSignal
    ): Promise<UnreadCountResponse> {
        const response =
            await httpClient.get<UnreadCountResponse>(
                '/notifications/unread-count',
                { signal }
            );

        return response.data;
    },

    async markRead(
        notificationId: Guid
    ): Promise<void> {
        await httpClient.post(
            `/notifications/${notificationId}/read`
        );
    },

    async markAllRead(): Promise<{
        markedRead: number;
    }> {
        const response =
            await httpClient.post<{
                markedRead: number;
            }>('/notifications/read-all');

        return response.data;
    },
};