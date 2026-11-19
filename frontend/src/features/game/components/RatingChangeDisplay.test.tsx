import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { GameResult, GameStatus, type GameDetails } from '@/types/api';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { RatingChangeDisplay } from './RatingChangeDisplay';

vi.mock('@/lib/api/playerApi', () => ({
    playersApi: {
        getRatingHistory: vi.fn(),
    },
}));

const game: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',
    blackPlayerId: 'player-a',
    whitePlayerId: 'player-b',
    currentTurnUserId: null,
    status: GameStatus.Finished,
    result: GameResult.BlackWin,
    winnerUserId: 'player-a',
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: '2026-11-19T12:10:00Z',
    lastMoveNumber: 15,
    moves: [],
    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

beforeEach(() => {
    vi.clearAllMocks();
});

function renderRating(queryClient: QueryClient) {
    return render(
        <QueryClientProvider client={queryClient}>
            <RatingChangeDisplay
                game={game}
                playerId="player-a"
            />
        </QueryClientProvider>
    );
}

describe('RatingChangeDisplay', () => {
    it('loads exact rating changes from history', async () => {
        vi.mocked(playersApi.getRatingHistory).mockResolvedValue([
            {
                gameId: game.gameId,
                oldRating: 1847,
                newRating: 1859,
                change: 12,
                changedAt: game.finishedAt!,
            },
        ]);

        const queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        });

        renderRating(queryClient);

        expect(
            await screen.findByText('+12')
        ).toBeInTheDocument();

        expect(
            screen.getByText('1847 → 1859')
        ).toBeInTheDocument();
    });

    it('prefers confirmed GameEnded event values', async () => {
        const queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        });

        queryClient.setQueryData(
            queryKeys.games.result(game.gameId),
            {
                gameId: game.gameId,
                result: GameResult.BlackWin,
                winnerUserId: 'player-a',
                finishedAt: game.finishedAt,
                blackPlayer: {
                    userId: 'player-a',
                    oldRating: 1800,
                    newRating: 1814,
                },
                whitePlayer: {
                    userId: 'player-b',
                    oldRating: 1800,
                    newRating: 1786,
                },
            }
        );

        renderRating(queryClient);

        expect(
            await screen.findByText('+14')
        ).toBeInTheDocument();

        expect(
            playersApi.getRatingHistory
        ).not.toHaveBeenCalled();
    });
});