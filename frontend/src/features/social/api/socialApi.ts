import type {
    BlockedUser,
    BlockUserRequest,
    Friend,
    FriendRequest,
    FriendRequestResult,
    Guid,
    SendFriendRequestRequest,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export interface BlockUserResult {
    blockedUserId: Guid;
    blockedAt: string;
}

export const socialApi = {
    async getFriends(
        signal?: AbortSignal
    ): Promise<Friend[]> {
        const response = await httpClient.get<Friend[]>(
            '/social/friends',
            { signal }
        );

        return response.data;
    },

    async getReceivedRequests(
        signal?: AbortSignal
    ): Promise<FriendRequest[]> {
        const response = await httpClient.get<FriendRequest[]>(
            '/social/friend-requests/received',
            { signal }
        );

        return response.data;
    },

    async getSentRequests(
        signal?: AbortSignal
    ): Promise<FriendRequest[]> {
        const response = await httpClient.get<FriendRequest[]>(
            '/social/friend-requests/sent',
            { signal }
        );

        return response.data;
    },

    async sendFriendRequest(
        receiverUserId: Guid
    ): Promise<FriendRequestResult> {
        const request: SendFriendRequestRequest = {
            receiverUserId,
        };

        const response = await httpClient.post<FriendRequestResult>(
            '/social/friend-requests',
            request
        );

        return response.data;
    },

    async acceptRequest(
        requestId: Guid
    ): Promise<FriendRequestResult> {
        const response = await httpClient.post<FriendRequestResult>(
            `/social/friend-requests/${requestId}/accept`
        );

        return response.data;
    },

    async declineRequest(
        requestId: Guid
    ): Promise<FriendRequestResult> {
        const response = await httpClient.post<FriendRequestResult>(
            `/social/friend-requests/${requestId}/decline`
        );

        return response.data;
    },

    async cancelRequest(
        requestId: Guid
    ): Promise<FriendRequestResult> {
        const response = await httpClient.post<FriendRequestResult>(
            `/social/friend-requests/${requestId}/cancel`
        );

        return response.data;
    },

    async removeFriend(userId: Guid): Promise<void> {
        await httpClient.delete(
            `/social/friends/${userId}`
        );
    },

    async getBlockedUsers(
        signal?: AbortSignal
    ): Promise<BlockedUser[]> {
        const response = await httpClient.get<BlockedUser[]>(
            '/social/blocks',
            { signal }
        );

        return response.data;
    },

    async blockUser(
        blockedUserId: Guid
    ): Promise<BlockUserResult> {
        const request: BlockUserRequest = {
            blockedUserId,
        };

        const response = await httpClient.post<BlockUserResult>(
            '/social/blocks',
            request
        );

        return response.data;
    },

    async unblockUser(userId: Guid): Promise<void> {
        await httpClient.delete(
            `/social/blocks/${userId}`
        );
    },
};