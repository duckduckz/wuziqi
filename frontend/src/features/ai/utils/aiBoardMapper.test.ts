import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    AiDifficulty,
    AiMatchResult,
    GameStatus,
    type AiMatch,
    type AiMove,
} from '@/types/api';

import { mapAiBoard } from './aiBoardMapper';

const baseMatch: AiMatch = {
    id: 'match-001',
    userId: 'player-001',
    difficulty: AiDifficulty.Beginner,
    status: GameStatus.Active,
    result: null,
    lastMoveNumber: 0,
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    moves: [],
};

function createMove(
    moveNumber: number,
    row: number,
    column: number,
    isBot: boolean
): AiMove {
    return {
        id: `move-${moveNumber}`,
        moveNumber,
        row,
        column,
        isBot,
        createdAt: '2026-11-19T12:01:00Z',
    };
}

describe('mapAiBoard', () => {
    it('starts with an empty board', () => {
        const board = mapAiBoard(baseMatch);

        expect(board.stones).toHaveLength(0);
        expect(board.lastMoveId).toBeNull();
        expect(board.isConsistent).toBe(true);
    });

    it('maps human stones to black and bot stones to white', () => {
        const match: AiMatch = {
            ...baseMatch,
            lastMoveNumber: 2,
            moves: [
                createMove(1, 7, 7, false),
                createMove(2, 7, 8, true),
            ],
        };

        const board = mapAiBoard(match);

        expect(board.isConsistent).toBe(true);
        expect(board.stones).toHaveLength(2);

        expect(board.stones[0].color).toBe('black');
        expect(board.stones[1].color).toBe('white');

        expect(board.lastMoveId).toBe('move-2');
    });

    it('rejects a duplicate occupied position', () => {
        const match: AiMatch = {
            ...baseMatch,
            lastMoveNumber: 2,
            moves: [
                createMove(1, 7, 7, false),
                createMove(2, 7, 7, true),
            ],
        };

        const board = mapAiBoard(match);

        expect(board.isConsistent).toBe(false);
    });

    it('rejects incorrect move ownership', () => {
        const match: AiMatch = {
            ...baseMatch,
            lastMoveNumber: 1,
            moves: [
                createMove(1, 7, 7, true),
            ],
        };

        expect(
            mapAiBoard(match).isConsistent
        ).toBe(false);
    });

    it('rejects missing moves in the sequence', () => {
        const match: AiMatch = {
            ...baseMatch,
            lastMoveNumber: 3,
            moves: [
                createMove(1, 7, 7, false),
                createMove(3, 7, 8, false),
            ],
        };

        expect(
            mapAiBoard(match).isConsistent
        ).toBe(false);
    });

    it('finds the winning line when the human wins', () => {
        const moves: AiMove[] = [
            createMove(1, 7, 3, false),
            createMove(2, 0, 0, true),
            createMove(3, 7, 4, false),
            createMove(4, 0, 1, true),
            createMove(5, 7, 5, false),
            createMove(6, 0, 2, true),
            createMove(7, 7, 6, false),
            createMove(8, 0, 3, true),
            createMove(9, 7, 7, false),
        ];

        const match: AiMatch = {
            ...baseMatch,
            status: GameStatus.Finished,
            result: AiMatchResult.PlayerWon,
            finishedAt: '2026-11-19T12:10:00Z',
            lastMoveNumber: 9,
            moves,
        };

        const board = mapAiBoard(match);

        expect(board.isConsistent).toBe(true);

        expect(board.winningLine).toEqual({
            start: {
                row: 7,
                column: 3,
            },
            end: {
                row: 7,
                column: 7,
            },
        });
    });

    it('does not show a winning line after resignation', () => {
        const match: AiMatch = {
            ...baseMatch,
            status: GameStatus.Finished,
            result: AiMatchResult.PlayerResigned,
            finishedAt: '2026-11-19T12:10:00Z',
        };

        expect(
            mapAiBoard(match).winningLine
        ).toBeNull();
    });
});