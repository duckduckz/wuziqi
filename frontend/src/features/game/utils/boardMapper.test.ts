import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    GameResult,
    GameStatus,
    type GameDetails,
    type GameMove,
} from '@/types/api';

import {
    mapGameBoard,
    normalizeMoves,
} from './boardMapper';

const BLACK_ID = 'black-player';
const WHITE_ID = 'white-player';

function createMove(
    moveNumber: number,
    row: number,
    column: number,
    playerUserId: string
): GameMove {
    return {
        id: `move-${moveNumber}`,
        moveNumber,
        row,
        column,
        playerUserId,
        createdAt: '2026-11-19T10:00:00Z',
    };
}

function createGame(
    moves: GameMove[],
    overrides: Partial<GameDetails> = {}
): GameDetails {
    return {
        gameId: 'game-id',
        roomId: 'room-id',
        blackPlayerId: BLACK_ID,
        whitePlayerId: WHITE_ID,
        currentTurnUserId: BLACK_ID,
        status: GameStatus.Active,
        result: null,
        winnerUserId: null,
        startedAt: '2026-11-19T10:00:00Z',
        finishedAt: null,
        lastMoveNumber: moves.length,
        moves,
        pendingDrawOfferedByUserId: null,
        pendingDrawOfferedAt: null,
        ...overrides,
    };
}

describe('normalizeMoves', () => {
    it('sorts moves by move number', () => {
        const moves = [
            createMove(2, 7, 8, WHITE_ID),
            createMove(1, 7, 7, BLACK_ID),
        ];

        const result = normalizeMoves(moves);

        expect(result.map((move) => move.moveNumber))
            .toEqual([1, 2]);
    });

    it('deduplicates by move ID', () => {
        const move = createMove(1, 7, 7, BLACK_ID);

        const result = normalizeMoves([move, move]);

        expect(result).toHaveLength(1);
    });
});

describe('mapGameBoard', () => {
    it('maps player IDs to correct stone colors', () => {
        const game = createGame([
            createMove(1, 7, 7, BLACK_ID),
            createMove(2, 7, 8, WHITE_ID),
        ]);

        const result = mapGameBoard(game);

        expect(result.isConsistent).toBe(true);
        expect(result.stones[0].color).toBe('black');
        expect(result.stones[1].color).toBe('white');
        expect(result.lastMoveId).toBe('move-2');
    });

    it('detects a missing move number', () => {
        const game = createGame(
            [
                createMove(1, 7, 7, BLACK_ID),
                createMove(3, 8, 8, BLACK_ID),
            ],
            {
                lastMoveNumber: 3,
            }
        );

        const result = mapGameBoard(game);

        expect(result.isConsistent).toBe(false);
    });

    it('detects two stones at the same intersection', () => {
        const game = createGame([
            createMove(1, 7, 7, BLACK_ID),
            createMove(2, 7, 7, WHITE_ID),
        ]);

        const result = mapGameBoard(game);

        expect(result.isConsistent).toBe(false);
    });

    it('does not create a winning line for a forfeit', () => {
        const game = createGame(
            [createMove(1, 7, 7, BLACK_ID)],
            {
                status: GameStatus.Finished,
                result: GameResult.Forfeit,
                winnerUserId: WHITE_ID,
                currentTurnUserId: null,
            }
        );

        const result = mapGameBoard(game);

        expect(result.winningLine).toBeNull();
    });

    it('highlights a confirmed horizontal five-in-a-row', () => {
        const moves = [
            createMove(1, 7, 3, BLACK_ID),
            createMove(2, 0, 0, WHITE_ID),
            createMove(3, 7, 4, BLACK_ID),
            createMove(4, 0, 1, WHITE_ID),
            createMove(5, 7, 5, BLACK_ID),
            createMove(6, 0, 2, WHITE_ID),
            createMove(7, 7, 6, BLACK_ID),
            createMove(8, 0, 3, WHITE_ID),
            createMove(9, 7, 7, BLACK_ID),
        ];

        const game = createGame(moves, {
            status: GameStatus.Finished,
            result: GameResult.BlackWin,
            winnerUserId: BLACK_ID,
            currentTurnUserId: null,
        });

        const result = mapGameBoard(game);

        expect(result.isConsistent).toBe(true);

        expect(result.winningLine).toEqual({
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
});