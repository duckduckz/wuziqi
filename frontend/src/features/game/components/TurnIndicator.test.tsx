import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import { GameResult, GameStatus, type GameDetails } from '@/types/api';
import { TurnIndicator } from './TurnIndicator';

const game: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',

    blackPlayerId: 'black-player',
    whitePlayerId: 'white-player',

    currentTurnUserId: 'black-player',

    status: GameStatus.Active,
    result: null,
    winnerUserId: null,

    startedAt: '2026-11-21T10:00:00Z',
    finishedAt: null,

    lastMoveNumber: 0,
    moves: [],

    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

describe('TurnIndicator', () => {
    it('shows the current black turn', () => {
        render(
            <TurnIndicator
                game={game}
                isMyTurn
            />
        );

        expect(
            screen.getByText("Black's Turn")
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Your Move/)
        ).toBeInTheDocument();
    });

    it('does not claim it is your move when it is not', () => {
        render(
            <TurnIndicator
                game={{
                    ...game,
                    currentTurnUserId:
                        'white-player',
                }}
                isMyTurn={false}
            />
        );

        expect(
            screen.getByText("White's Turn")
        ).toBeInTheDocument();

        expect(
            screen.queryByText(/Your Move/)
        ).not.toBeInTheDocument();
    });

    it('shows the confirmed final result', () => {
        render(
            <TurnIndicator
                game={{
                    ...game,
                    status: GameStatus.Finished,
                    result: GameResult.BlackWin,
                    winnerUserId: 'black-player',
                    currentTurnUserId: null,
                    finishedAt:
                        '2026-11-21T10:20:00Z',
                }}
                isMyTurn={false}
            />
        );

        expect(
            screen.getByText('Black Wins')
        ).toBeInTheDocument();
    });
});
