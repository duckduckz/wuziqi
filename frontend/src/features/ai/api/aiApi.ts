import type {
    AiMatch,
    AiMatchSummary,
    CreateAiGameRequest,
    Guid,
    PlaceAiMoveRequest,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export const aiApi = {
    async createAiGame(
        request: CreateAiGameRequest
    ): Promise<AiMatch> {
        const response = await httpClient.post<AiMatch>(
            '/ai-games',
            request
        );

        return response.data;
    },

    async getAiGames(
        take: number = 20,
        signal?: AbortSignal
    ): Promise<AiMatchSummary[]> {
        const response = await httpClient.get<AiMatchSummary[]>(
            '/ai-games',
            {
                params: { take },
                signal,
            }
        );

        return response.data;
    },

    async getAiGame(
        matchId: Guid,
        signal?: AbortSignal
    ): Promise<AiMatch> {
        const response = await httpClient.get<AiMatch>(
            `/ai-games/${matchId}`,
            { signal }
        );

        return response.data;
    },

    async placeAiMove(
        matchId: Guid,
        request: PlaceAiMoveRequest
    ): Promise<AiMatch> {
        const response = await httpClient.post<AiMatch>(
            `/ai-games/${matchId}/moves`,
            request
        );

        return response.data;
    },

    async resignAiGame(
        matchId: Guid
    ): Promise<AiMatch> {
        const response = await httpClient.post<AiMatch>(
            `/ai-games/${matchId}/resign`
        );

        return response.data;
    },
};
