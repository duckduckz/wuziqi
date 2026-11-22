import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import { GameResult, GameStatus, type GameDetails } from '@/types/api';
import { GameInfoPanel } from './GameInfoPanel';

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

describe('GameInfoPanel ink design', () => {
    it('renders the game information section', () => {
        render(
            <div className="ink-ui ink-game">
                <GameInfoPanel game={game} />
            </div>
        );

        expect(
            screen.getByText('Game Information')
        ).toBeInTheDocument();

        expect(
            screen.getByText('game-001')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Standard 15×15')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Playing')
        ).toBeInTheDocument();
    });

    it('renders finished status correctly', () => {
        render(
            <div className="ink-ui ink-game">
                <GameInfoPanel
                    game={{
                        ...game,
                        status: GameStatus.Finished,
                        result: GameResult.BlackWin,
                        winnerUserId: 'black-player',
                        currentTurnUserId: null,
                        finishedAt:
                            '2026-11-21T10:20:00Z',
                    }}
                />
            </div>
        );

        expect(
            screen.getByText('Finished')
        ).toBeInTheDocument();
    });

    it('shows unknown visibility and spectators when room details are absent', () => {
        render(
            <div className="ink-ui ink-game">
                <GameInfoPanel game={game} />
            </div>
        );

        expect(
            screen.getAllByText('Unknown')
        ).toHaveLength(2);
    });
});
