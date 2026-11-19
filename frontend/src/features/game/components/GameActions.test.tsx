import {
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { GameResult, GameStatus, type GameDetails } from '@/types/api';

import { gamesApi } from '@/lib/api/gameApi';
import { GameActions } from './GameActions';

vi.mock('@/lib/api/gameApi', () => ({
    gamesApi: {
        resign: vi.fn(),
        offerDraw: vi.fn(),
        acceptDraw: vi.fn(),
        declineDraw: vi.fn(),
        cancelDraw: vi.fn(),
    },
}));

const game: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',
    blackPlayerId: 'black-player',
    whitePlayerId: 'white-player',
    currentTurnUserId: 'black-player',
    status: GameStatus.Active,
    result: null,
    winnerUserId: null,
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    lastMoveNumber: 5,
    moves: [],
    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute('open', '');
    };

    HTMLDialogElement.prototype.close = function () {
        this.removeAttribute('open');
    };
});

beforeEach(() => {
    vi.clearAllMocks();
});

function renderActions(
    currentGame: GameDetails = game,
    viewerUserId = 'black-player'
) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <GameActions
                game={currentGame}
                viewerUserId={viewerUserId}
            />
        </QueryClientProvider>
    );
}

describe('GameActions', () => {
    it('requires confirmation before resigning', async () => {
        vi.mocked(gamesApi.resign).mockResolvedValue({
            ...game,
            status: GameStatus.Finished,
            result: GameResult.Forfeit,
            winnerUserId: 'white-player',
            finishedAt: '2026-11-19T12:10:00Z',
        });

        renderActions();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Resign',
            })
        );

        expect(gamesApi.resign).not.toHaveBeenCalled();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Confirm Resign',
            })
        );

        await waitFor(() => {
            expect(gamesApi.resign).toHaveBeenCalledWith(
                game.gameId
            );
        });
    });

    it('allows the player to offer a draw', async () => {
        vi.mocked(gamesApi.offerDraw).mockResolvedValue({
            ...game,
            pendingDrawOfferedByUserId: 'black-player',
            pendingDrawOfferedAt: '2026-11-19T12:05:00Z',
        });

        renderActions();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Offer Draw',
            })
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Send Draw Offer',
            })
        );

        await waitFor(() => {
            expect(gamesApi.offerDraw).toHaveBeenCalledWith(
                game.gameId
            );
        });
    });

    it('allows an opponent to accept a draw', async () => {
        const pendingGame: GameDetails = {
            ...game,
            pendingDrawOfferedByUserId: 'white-player',
            pendingDrawOfferedAt: '2026-11-19T12:05:00Z',
        };

        vi.mocked(gamesApi.acceptDraw).mockResolvedValue({
            ...pendingGame,
            status: GameStatus.Finished,
            result: GameResult.Draw,
            currentTurnUserId: null,
            winnerUserId: null,
            finishedAt: '2026-11-19T12:10:00Z',
            pendingDrawOfferedByUserId: null,
            pendingDrawOfferedAt: null,
        });

        renderActions(pendingGame);

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Respond to Draw',
            })
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Accept Draw',
            })
        );

        await waitFor(() => {
            expect(gamesApi.acceptDraw).toHaveBeenCalledWith(
                game.gameId
            );
        });
    });

    it('does not show game actions to spectators', () => {
        const { container } = renderActions(
            game,
            'spectator-id'
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('does not show actions after the match finishes', () => {
        const { container } = renderActions({
            ...game,
            status: GameStatus.Finished,
            result: GameResult.BlackWin,
            winnerUserId: 'black-player',
            currentTurnUserId: null,
            finishedAt: '2026-11-19T12:10:00Z',
        });

        expect(container).toBeEmptyDOMElement();
    });
});