
import type {
    GameDetails,
    GameMove,
    Guid,
    PlaceMoveRequest,
    PlaceMoveResult,
} from '@/types/api';

import { httpClient } from './httpClient';

export const gamesApi = {
    async getGame(gameId: Guid, signal?: AbortSignal): Promise<GameDetails> {
        const response = await httpClient.get<GameDetails>(
            `/games/${gameId}`,
            { signal }
        );

        return response.data;
    },

    async getMoves(gameId: Guid,signal?: AbortSignal): Promise<GameMove[]> {
        const response = await httpClient.get<GameMove[]>(
            `/games/${gameId}/moves`,
            { signal }
        );

        return response.data;
    },

    async placeMove(gameId: Guid, request: PlaceMoveRequest): Promise<PlaceMoveResult> {
        const response = await httpClient.post<PlaceMoveResult>(
            `/games/${gameId}/moves`,
            request
        );

        return response.data;
    },

    async resign(gameId: Guid): Promise<GameDetails> {
        const response = await httpClient.post<GameDetails>(
            `/games/${gameId}/resign`
        );

        return response.data;
    },

    async offerDraw(gameId: Guid): Promise<GameDetails> {
        const response = await httpClient.post<GameDetails>(
            `/games/${gameId}/draw-offer`
        );

        return response.data;
    },

    async acceptDraw(gameId: Guid): Promise<GameDetails> {
        const response = await httpClient.post<GameDetails>(
            `/games/${gameId}/draw-offer/accept`
        );

        return response.data;
    },

    async declineDraw(gameId: Guid): Promise<GameDetails> {
        const response = await httpClient.post<GameDetails>(
            `/games/${gameId}/draw-offer/decline`
        );

        return response.data;
    },

    async cancelDraw(gameId: Guid): Promise<GameDetails> {
        const response = await httpClient.post<GameDetails>(
            `/games/${gameId}/draw-offer/cancel`
        );

        return response.data;
    },
};
