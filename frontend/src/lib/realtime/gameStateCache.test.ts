import { describe, expect, it } from 'vitest';

import {
    GameResult,
    GameStatus,
    type GameDetails,
    type PlaceMoveResult,
} from '@/types/api';

import type {
    GameEndedEvent,
    MovePlacedEvent,
    TurnChangedEvent,
} from '@/types/realtime';

import {
    applyGameEnded,
    applyMovePlaced,
    applyPlaceMoveResult,
    applyTurnChanged,
} from './gameStateCache';

const activeGame: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',
    blackPlayerId: 'player-black',
    whitePlayerId: 'player-white',
    currentTurnUserId: 'player-black',
    status: GameStatus.Active,
    result: null,
    winnerUserId: null,
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    lastMoveNumber: 0,
    moves: [],
    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

const moveEvent: MovePlacedEvent = {
    gameId: activeGame.gameId,
    moveId: 'move-001',
    moveNumber: 1,
    playerUserId: 'player-black',
    row: 7,
    column: 7,
    createdAt: '2026-11-19T12:00:05Z',
};

const turnEvent: TurnChangedEvent = {
    gameId: activeGame.gameId,
    currentTurnUserId: 'player-white',
    nextMoveNumber: 2,
    changedAt: '2026-11-19T12:00:05Z',
};

const endedEvent: GameEndedEvent = {
    gameId: activeGame.gameId,
    result: GameResult.BlackWin,
    winnerUserId: 'player-black',
    finishedAt: '2026-11-19T12:01:00Z',
    blackPlayer: {
        userId: 'player-black',
        oldRating: 1200,
        newRating: 1216,
    },
    whitePlayer: {
        userId: 'player-white',
        oldRating: 1200,
        newRating: 1184,
    },
};

describe('gameStateCache', () => {
    it('adds a server-confirmed SignalR move immediately', () => {
        const updated = applyMovePlaced(
            activeGame,
            moveEvent
        );

        expect(updated?.moves).toHaveLength(1);
        expect(updated?.moves[0].row).toBe(7);
        expect(updated?.moves[0].column).toBe(7);
        expect(updated?.lastMoveNumber).toBe(1);
    });

    it('does not add the same move twice', () => {
        const first = applyMovePlaced(
            activeGame,
            moveEvent
        );

        const duplicate = applyMovePlaced(
            first,
            moveEvent
        );

        expect(duplicate?.moves).toHaveLength(1);
        expect(duplicate?.lastMoveNumber).toBe(1);
    });

    it('does not invent missing moves', () => {
        const skippedMove = {
            ...moveEvent,
            moveId: 'move-003',
            moveNumber: 3,
        };

        const updated = applyMovePlaced(
            activeGame,
            skippedMove
        );

        expect(updated).toEqual(activeGame);
    });

    it('uses a confirmed POST move response', () => {
        const response: PlaceMoveResult = {
            gameId: activeGame.gameId,
            move: {
                id: moveEvent.moveId,
                playerUserId: moveEvent.playerUserId,
                moveNumber: moveEvent.moveNumber,
                row: moveEvent.row,
                column: moveEvent.column,
                createdAt: moveEvent.createdAt,
            },
            status: GameStatus.Active,
            currentTurnUserId: 'player-white',
            result: null,
            winnerUserId: null,
            lastMoveNumber: 1,
        };

        const updated = applyPlaceMoveResult(
            activeGame,
            response
        );

        expect(updated?.moves).toHaveLength(1);
        expect(updated?.currentTurnUserId).toBe(
            'player-white'
        );
    });

    it('changes the turn after the confirmed move', () => {
        const afterMove = applyMovePlaced(
            activeGame,
            moveEvent
        );

        const afterTurn = applyTurnChanged(
            afterMove,
            turnEvent
        );

        expect(afterTurn?.currentTurnUserId).toBe(
            'player-white'
        );
    });

    it('finishes the game immediately on GameEnded', () => {
        const updated = applyGameEnded(
            activeGame,
            endedEvent
        );

        expect(updated?.status).toBe(
            GameStatus.Finished
        );

        expect(updated?.result).toBe(
            GameResult.BlackWin
        );

        expect(updated?.winnerUserId).toBe(
            'player-black'
        );

        expect(updated?.finishedAt).toBe(
            endedEvent.finishedAt
        );

        expect(updated?.currentTurnUserId).toBeNull();
    });


    it('finishes the game from the winning move HTTP response', () => {
        const winningResponse: PlaceMoveResult = {
            gameId: activeGame.gameId,
            move: {
                id: 'move-001',
                playerUserId: 'player-black',
                moveNumber: 1,
                row: 7,
                column: 7,
                createdAt: '2026-11-19T12:00:05Z',
            },
            status: GameStatus.Finished,
            currentTurnUserId: null,
            result: GameResult.BlackWin,
            winnerUserId: 'player-black',
            lastMoveNumber: 1,
        };

        const updated = applyPlaceMoveResult(
            activeGame,
            winningResponse
        );

        expect(updated?.status).toBe(GameStatus.Finished);

        expect(updated?.result).toBe(GameResult.BlackWin);

        expect(updated?.winnerUserId).toBe('player-black');

        expect(updated?.currentTurnUserId).toBeNull();

        expect(updated?.moves).toHaveLength(1);
    });

    it('handles a winning HTTP response after SignalR delivered the move', () => {
        const afterSignalR = applyMovePlaced(
            activeGame,
            moveEvent
        );

        expect(afterSignalR?.moves).toHaveLength(1);

        const winningResponse: PlaceMoveResult = {
            gameId: activeGame.gameId,
            move: {
                id: moveEvent.moveId,
                playerUserId: moveEvent.playerUserId,
                moveNumber: moveEvent.moveNumber,
                row: moveEvent.row,
                column: moveEvent.column,
                createdAt: moveEvent.createdAt,
            },
            status: GameStatus.Finished,
            currentTurnUserId: null,
            result: GameResult.BlackWin,
            winnerUserId: 'player-black',
            lastMoveNumber: 1,
        };

        const updated = applyPlaceMoveResult(
            afterSignalR,
            winningResponse
        );

        // The move must not be duplicated.
        expect(updated?.moves).toHaveLength(1);

        // The response must still finish the game.
        expect(updated?.status).toBe(GameStatus.Finished);

        expect(updated?.result).toBe(GameResult.BlackWin);

        expect(updated?.winnerUserId).toBe('player-black');
    });

});
