import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    render,
    screen,
} from '@testing-library/react';

import {
    GameResult,
    GameStatus,
    type GameDetails,
} from '@/types/api';

import { GameResultScreen } from './GameResultScreen';

vi.mock('./GameResultPlayerCard', () => ({
    GameResultPlayerCard: ({
        color,
    }: {
        color: string;
    }) => (
        <div data-testid={`result-player-${color}`}>
            {color} player
        </div>
    ),
}));

vi.mock('./PostGameActions', () => ({
    PostGameActions: () => (
        <div>Result Actions</div>
    ),
}));

const game: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',

    blackPlayerId: 'black-player',
    whitePlayerId: 'white-player',

    currentTurnUserId: null,

    status: GameStatus.Finished,
    result: GameResult.BlackWin,
    winnerUserId: 'black-player',

    startedAt: '2026-11-22T10:00:00Z',
    finishedAt: '2026-11-22T10:15:00Z',

    lastMoveNumber: 35,
    moves: [],

    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

describe('GameResultScreen ink presentation', () => {
    it('shows victory and verified game metadata', () => {
        const { container } = render(
            <GameResultScreen
                game={game}
                viewerUserId="black-player"
            />
        );

        expect(
            screen.getByText('Victory!')
        ).toBeInTheDocument();

        expect(
            container.querySelector(
                '[data-result="victory"]'
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText('1 – 0')
        ).toBeInTheDocument();

        expect(
            screen.getByText('15m 0s')
        ).toBeInTheDocument();

        expect(
            screen.getByText('35')
        ).toBeInTheDocument();
    });

    it('shows defeat for the losing player', () => {
        render(
            <GameResultScreen
                game={game}
                viewerUserId="white-player"
            />
        );

        expect(
            screen.getByText('Defeat')
        ).toBeInTheDocument();
    });

    it('shows draw correctly', () => {
        render(
            <GameResultScreen
                game={{
                    ...game,
                    result: GameResult.Draw,
                    winnerUserId: null,
                }}
                viewerUserId="black-player"
            />
        );

        expect(
            screen.getByText('Draw!')
        ).toBeInTheDocument();

        expect(
            screen.getByText('½ – ½')
        ).toBeInTheDocument();
    });

    it('shows forfeit information', () => {
        render(
            <GameResultScreen
                game={{
                    ...game,
                    result: GameResult.Forfeit,
                }}
                viewerUserId="black-player"
            />
        );

        expect(
            screen.getByText('Finished by Forfeit')
        ).toBeInTheDocument();
    });
});
