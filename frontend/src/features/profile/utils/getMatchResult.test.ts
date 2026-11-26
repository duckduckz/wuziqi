import { describe, expect, it } from 'vitest';

import { GameResult, type GameHistoryItem } from '@/types/api';

import { getMatchResult } from './getMatchResult';

const match: GameHistoryItem = {
    gameId: 'game-1',
    roomId: 'room-1',

    opponentUserId: 'player-2',
    opponentUsername: 'player002',
    opponentDisplayName: 'Player Two',

    playedBlack: true,

    result: GameResult.BlackWin,
    winnerUserId: 'player-1',

    moveCount: 9,

    startedAt: '2026-11-19T10:00:00Z',
    finishedAt: '2026-11-19T10:05:00Z',
};

describe('getMatchResult', () => {
    it('returns victory for the winner', () => {
        expect(
            getMatchResult(match, 'player-1')
        ).toBe('Victory');
    });

    it('returns defeat for the losing player', () => {
        expect(
            getMatchResult(match, 'player-2')
        ).toBe('Defeat');
    });

    it('returns draw for a drawn match', () => {
        expect(
            getMatchResult(
                {
                    ...match,
                    result: GameResult.Draw,
                    winnerUserId: null,
                },
                'player-1'
            )
        ).toBe('Draw');
    });

    it('handles a forfeit victory', () => {
        expect(
            getMatchResult(
                {
                    ...match,
                    result: GameResult.Forfeit,
                    winnerUserId: 'player-1',
                },
                'player-1'
            )
        ).toBe('Victory');
    });

    it('handles unfinished matches', () => {
        expect(
            getMatchResult(
                {
                    ...match,
                    result: null,
                    winnerUserId: null,
                    finishedAt: null,
                },
                'player-1'
            )
        ).toBe('In Progress');
    });
});