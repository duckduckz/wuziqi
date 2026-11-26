import type {
    Guid,
    GameHistoryItem,
    PagedResult,
    PlayerProfile,
    PlayerSearchQuery,
    RatingHistoryPoint,
    UserSearchResult,
    GameHistoryQuery,
    UpdatePlayerProfileRequest,
} from '@/types/api';
import { httpClient } from "./httpClient";

export const playersApi = {
    async getMe(signal?: AbortSignal): Promise<PlayerProfile> {
        const response = await httpClient.get<PlayerProfile>(
            '/players/me',
            { signal }
        );

        return response.data;
    },

    async updateMe(
        request: UpdatePlayerProfileRequest
    ): Promise<PlayerProfile> {
        const response = await httpClient.patch<PlayerProfile>(
            '/players/me',
            request
        );

        return response.data;
    },

    async search(query: PlayerSearchQuery, signal?: AbortSignal): Promise<PagedResult<UserSearchResult>> {
        const response = await httpClient.get<PagedResult<UserSearchResult>>('/players/search', {
            params: query,
            signal,
        });

        return response.data
    },

    async getById(userId: Guid, signal?: AbortSignal): Promise<PlayerProfile> {
        const response = await httpClient.get<PlayerProfile>(
            `/players/${userId}`,
            { signal }
        );

        return response.data;
    },

    async getRatingHistory(
        userId: Guid,
        query: {
            from?: string;
            to?: string;
            take?: number;
        } = {},
        signal?: AbortSignal
    ): Promise<RatingHistoryPoint[]> {
        const response = await httpClient.get<RatingHistoryPoint[]>(
            `/players/${userId}/rating-history`,
            {
                params: query,
                signal,
            }
        );

        return response.data;
    },


    async getHistory(
        userId: Guid,
        query: GameHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<GameHistoryItem>> {
        const response = await httpClient.get<
            PagedResult<GameHistoryItem>
        >(
            `/players/${userId}/history`,
            {
                params: query,
                signal,
            }
        );

        return response.data;
    },


    async getGameHistory(
        userId: Guid,
        query: GameHistoryQuery = {},
        signal?: AbortSignal
    ): Promise<PagedResult<GameHistoryItem>> {
        const response = await httpClient.get<
            PagedResult<GameHistoryItem>
        >(
            `/players/${userId}/history`,
            {
                params: query,
                signal,
            }
        );

        return response.data;
    },



};

