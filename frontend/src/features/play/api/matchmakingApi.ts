import type { MatchmakingSnapshot } from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export const matchmakingApi = {
    async startSearch(): Promise<MatchmakingSnapshot> {
        const response =
            await httpClient.post<MatchmakingSnapshot>(
                '/matchmaking/search'
            );

        return response.data;
    },

    async getStatus(
        signal?: AbortSignal
    ): Promise<MatchmakingSnapshot> {
        const response =
            await httpClient.get<MatchmakingSnapshot>(
                '/matchmaking/status',
                { signal }
            );

        return response.data;
    },

    async cancelSearch(): Promise<MatchmakingSnapshot> {
        const response =
            await httpClient.delete<MatchmakingSnapshot>(
                '/matchmaking/search'
            );

        return response.data;
    },
};
