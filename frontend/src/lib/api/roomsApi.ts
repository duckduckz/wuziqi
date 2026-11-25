import type {
    CreateRoomRequest,
    Guid,
    JoinRoomRequest,
    PagedResult,
    RoomDetails,
    RoomListItem,
    RoomListQuery,
    UpdateRoomSettingsRequest,
} from '@/types/api';

import { httpClient } from './httpClient';

export const roomsApi = {
    async getRooms(
        query: RoomListQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<RoomListItem>> {
        const response = await httpClient.get<PagedResult<RoomListItem>>('/rooms', {
            params: query,
            signal,
        });

        return response.data;
    },

    async getRoom(roomId: Guid, signal?: AbortSignal): Promise<RoomDetails> {
        const response = await httpClient.get<RoomDetails>(
            `/rooms/${roomId}`,
            { signal }
        );

        return response.data;
    },

    async createRoom(request: CreateRoomRequest): Promise<RoomDetails> {
        const response = await httpClient.post<RoomDetails>(
            '/rooms',
            request
        );

        return response.data;
    },

    async joinRoom(roomId: Guid, request: JoinRoomRequest = {}): Promise<RoomDetails> {
        const response = await httpClient.post<RoomDetails>(
            `/rooms/${roomId}/join`,
            request
        );

        return response.data;
    },

    async leaveRoom(roomId: Guid): Promise<void> {
        await httpClient.post(
        `/rooms/${roomId}/leave`
        );
    },

    async startRoom(roomId: Guid): Promise<RoomDetails> {
        const response = await httpClient.post<RoomDetails>(
            `/rooms/${roomId}/start`
        );

        return response.data;
    },

    async updateSettings(roomId: Guid,request: UpdateRoomSettingsRequest): Promise<RoomDetails> {
        const response = await httpClient.put<RoomDetails>(
            `/rooms/${roomId}/settings`,
            request
        );

        return response.data;
    },


    async enterQuickMatch(): Promise<RoomDetails> {
        const response = await httpClient.post<RoomDetails>(
            '/rooms/quick-match'
        );

        return response.data;
    },

    async cancelQuickMatch(
        roomId: Guid
    ): Promise<RoomDetails> {
        const response = await httpClient.post<RoomDetails>(
            `/rooms/${roomId}/quick-match/cancel`
        );

        return response.data;
    },


    async getGuestCurrentRoom(
        signal?: AbortSignal
    ): Promise<{
        roomId: Guid | null;
        isPlaying: boolean;
    }> {
        const response = await httpClient.get<{
            roomId: Guid | null;
            isPlaying: boolean;
        }>('/rooms/current', {
            signal,
        });

        return response.data;
    },


};
