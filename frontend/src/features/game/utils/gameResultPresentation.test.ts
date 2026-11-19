import { describe, expect, it } from 'vitest';

import { GameResult, GameStatus, type GameDetails } from '@/types/api';
import { getGameResultPresentation } from './gameResultPresentation';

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
    lastMoveNumber: 23,
    moves: [],
    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

describe('getGameResultPresentation', () => {
    it('shows victory to the winner', () => {
        const result = getGameResultPresentation(
            game,
            'player-a'
        );

        expect(result.kind).toBe('victory');
        expect(result.title).toBe('Victory!');
    });

    it('shows defeat to the losing player', () => {
        const result = getGameResultPresentation(
            game,
            'player-b'
        );

        expect(result.kind).toBe('defeat');
    });

    it('shows a draw to both players', () => {
        const drawnGame = {
            ...game,
            result: GameResult.Draw,
            winnerUserId: null,
        };

        expect(
            getGameResultPresentation(
                drawnGame,
                'player-a'
            ).kind
        ).toBe('draw');

        expect(
            getGameResultPresentation(
                drawnGame,
                'player-b'
            ).kind
        ).toBe('draw');
    });

    it('explains a forfeit without calling it a normal win', () => {
        const forfeitedGame = {
            ...game,
            result: GameResult.Forfeit,
        };

        const winner = getGameResultPresentation(
            forfeitedGame,
            'player-a'
        );

        const loser = getGameResultPresentation(
            forfeitedGame,
            'player-b'
        );

        expect(winner.kind).toBe('victory');
        expect(winner.isForfeit).toBe(true);
        expect(winner.description).toMatch(/forfeited/i);

        expect(loser.kind).toBe('defeat');
        expect(loser.isForfeit).toBe(true);
    });

    it('does not describe a spectator as the winner', () => {
        const result = getGameResultPresentation(
            game,
            'spectator-id'
        );

        expect(result.kind).toBe('spectator');
    });

    it('rejects active games', () => {
        expect(() =>
            getGameResultPresentation({
                ...game,
                status: GameStatus.Active,
                result: null,
                winnerUserId: null,
            })
        ).toThrow();
    });
});