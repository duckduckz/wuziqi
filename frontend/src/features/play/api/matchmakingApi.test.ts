import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import type { AxiosResponse } from 'axios';

import { httpClient } from '@/lib/api/httpClient';

import { matchmakingApi } from './matchmakingApi';

vi.mock('@/lib/api/httpClient', () => ({
    httpClient: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
    },
}));

function response(data: unknown): AxiosResponse {
    return { data } as AxiosResponse;
}

beforeEach(() => {
    vi.clearAllMocks();
});

describe('matchmakingApi', () => {
    it('starts a search', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            response({
                status: 'searching',
                roomId: null,
                gameId: null,
                matchCreated: false,
            })
        );

        const result =
            await matchmakingApi.startSearch();

        expect(httpClient.post).toHaveBeenCalledWith(
            '/matchmaking/search'
        );

        expect(result.status).toBe('searching');
    });

    it('gets matchmaking status', async () => {
        vi.mocked(httpClient.get).mockResolvedValue(
            response({
                status: 'matched',
                roomId: 'room-123',
                gameId: 'game-123',
                matchCreated: false,
            })
        );

        const result =
            await matchmakingApi.getStatus();

        expect(httpClient.get).toHaveBeenCalledWith(
            '/matchmaking/status',
            { signal: undefined }
        );

        expect(result.gameId).toBe('game-123');
    });

    it('cancels a search', async () => {
        vi.mocked(httpClient.delete).mockResolvedValue(
            response({
                status: 'idle',
                roomId: null,
                gameId: null,
                matchCreated: false,
            })
        );

        const result =
            await matchmakingApi.cancelSearch();

        expect(httpClient.delete).toHaveBeenCalledWith(
            '/matchmaking/search'
        );

        expect(result.status).toBe('idle');
    });
});
