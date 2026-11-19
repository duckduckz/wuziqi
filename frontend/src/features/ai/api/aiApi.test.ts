import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { AiDifficulty } from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

import { aiApi } from './aiApi';
import type { AxiosResponse } from 'axios';

vi.mock('@/lib/api/httpClient', () => ({
    httpClient: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

function mockResponse(data: unknown): AxiosResponse {
    return { data } as AxiosResponse;
}

beforeEach(() => {
    vi.clearAllMocks();
});

describe('aiApi', () => {
    it('creates an AI game with numeric difficulty', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({ id: 'match-001' })
        );

        await aiApi.createAiGame({
            difficulty: AiDifficulty.Advanced,
        });

        expect(httpClient.post).toHaveBeenCalledWith(
            '/ai-games',
            {
                difficulty: 2,
            }
        );
    });

    it('submits a move with expectedMoveNumber', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({ id: 'match-001' })
        );
        await aiApi.placeAiMove(
            'match-001',
            {
                row: 7,
                column: 7,
                expectedMoveNumber: 4,
            }
        );

        expect(httpClient.post).toHaveBeenCalledWith(
            '/ai-games/match-001/moves',
            {
                row: 7,
                column: 7,
                expectedMoveNumber: 4,
            }
        );
    });

    it('resigns using the dedicated AI endpoint', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({ id: 'match-001' })
        );
        await aiApi.resignAiGame('match-001');

        expect(httpClient.post).toHaveBeenCalledWith(
            '/ai-games/match-001/resign'
        );
    });


    it('requests recent matches using take', async () => {
        vi.mocked(httpClient.get).mockResolvedValue(
            mockResponse([])
        );

        const result = await aiApi.getAiGames(20);

        expect(httpClient.get).toHaveBeenCalledWith(
            '/ai-games',
            {
                params: { take: 20 },
                signal: undefined,
            }
        );

        expect(result).toEqual([]);
    });

});