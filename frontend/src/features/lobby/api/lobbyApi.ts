import type {
    CreateConversationResponse,
    Friend,
    FriendRequestResult,
    Guid,
    LobbyMessage,
    MessageHistoryQuery,
    OnlinePlayer,
    OnlinePlayersQuery,
    PagedResult,
    RoomListQuery,
    SendMessageRequest,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';
import { roomsApi } from '@/lib/api/roomsApi';

export const lobbyApi = {
    getRooms: (
        query: RoomListQuery,
        signal?: AbortSignal
    ) => roomsApi.getRooms(query, signal),

    createRoom: roomsApi.createRoom,
    joinRoom: roomsApi.joinRoom,
    leaveRoom: roomsApi.leaveRoom,

    // GET /api/players/online
    async getOnlinePlayers(
        query: OnlinePlayersQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<OnlinePlayer>> {
        const response = await httpClient.get<
            PagedResult<OnlinePlayer>
        >('/players/online', {
            params: query,
            signal,
        });

        return response.data;
    },

    // GET /api/social/friends
    async getFriends(
        signal?: AbortSignal
    ): Promise<Friend[]> {
        const response = await httpClient.get<Friend[]>(
            '/social/friends',
            { signal }
        );

        return response.data;
    },

    // POST /api/social/friend-requests
    async sendFriendRequest(
        receiverUserId: Guid
    ): Promise<FriendRequestResult> {
        const response = await httpClient.post<
            FriendRequestResult
        >('/social/friend-requests', {
            receiverUserId,
        });

        return response.data;
    },

    // POST /api/conversations
    async createConversation(
        otherUserId: Guid
    ): Promise<CreateConversationResponse> {
        const response = await httpClient.post<
            CreateConversationResponse
        >('/conversations', {
            otherUserId,
        });

        return response.data;
    },

    // GET /api/messages/lobby
    async getLobbyMessages(
        query: MessageHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<LobbyMessage[]> {
        const response = await httpClient.get<
            LobbyMessage[]
        >('/messages/lobby', {
            params: query,
            signal,
        });

        return response.data;
    },

    // POST /api/messages/lobby
    async sendLobbyMessage(
        request: SendMessageRequest
    ): Promise<LobbyMessage> {
        const response = await httpClient.post<
            LobbyMessage
        >('/messages/lobby', request);

        return response.data;
    },


    async sendGuestLobbyMessage(
        request: SendMessageRequest
    ): Promise<LobbyMessage> {
        const response = await httpClient.post<LobbyMessage>(
            '/messages/lobby/guest',
            request
        );

        return response.data;
    },

};
