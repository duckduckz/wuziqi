import {
    GameStatus,
    type GameDetails,
    type GameMove,
    type PlaceMoveResult,
} from '@/types/api';

import type {
    GameEndedEvent,
    MovePlacedEvent,
    TurnChangedEvent,
} from '@/types/realtime';

function appendConfirmedMove(
    current: GameDetails | undefined,
    move: GameMove,
    nextTurnUserId: string | null
): GameDetails | undefined {
    if (!current) {
        return current;
    }

    // move might already arrived through the other channel.
    if (current.moves.some((existing) => existing.id === move.id)) {
        return current;
    }

    // Nno construct an incomplete or inconsistent move sequence.
    if (
        move.moveNumber !== current.lastMoveNumber + 1 ||
        current.moves.length !== current.lastMoveNumber
    ) {
        return current;
    }

    return {
        ...current,
        moves: [...current.moves, move],
        lastMoveNumber: move.moveNumber,
        currentTurnUserId: nextTurnUserId,
        pendingDrawOfferedByUserId: null,
        pendingDrawOfferedAt: null,
    };
}

export function applyMovePlaced(
    current: GameDetails | undefined,
    event: MovePlacedEvent
): GameDetails | undefined {
    if (!current || current.gameId !== event.gameId) {
        return current;
    }

    return appendConfirmedMove(
        current,
        {
            id: event.moveId,
            playerUserId: event.playerUserId,
            moveNumber: event.moveNumber,
            row: event.row,
            column: event.column,
            createdAt: event.createdAt,
        },
        null
    );
}


export function applyPlaceMoveResult(
    current: GameDetails | undefined,
    result: PlaceMoveResult
): GameDetails | undefined {
    if (!current || current.gameId !== result.gameId) {
        return current;
    }

    const updated = appendConfirmedMove(
        current,
        result.move,
        result.currentTurnUserId
    );

    if (!updated) {
        return current;
    }

    if (updated.lastMoveNumber !== result.lastMoveNumber) {
        return updated;
    }

    //no overwrite that state with an older active response.
    if (
        updated.status === GameStatus.Finished &&
        result.status === GameStatus.Active
    ) {
        return updated;
    }

    return {
        ...updated,
        status: result.status,
        result: result.result,
        winnerUserId: result.winnerUserId,
        currentTurnUserId: result.currentTurnUserId,
    };
}


export function applyTurnChanged(
    current: GameDetails | undefined,
    event: TurnChangedEvent
): GameDetails | undefined {
    if (
        !current ||
        current.gameId !== event.gameId ||
        current.status !== GameStatus.Active ||
        current.lastMoveNumber !== event.nextMoveNumber - 1
    ) {
        return current;
    }

    return {
        ...current,
        currentTurnUserId: event.currentTurnUserId,
    };
}

export function applyGameEnded(
    current: GameDetails | undefined,
    event: GameEndedEvent
): GameDetails | undefined {
    if (!current || current.gameId !== event.gameId) {
        return current;
    }

    return {
        ...current,
        status: GameStatus.Finished,
        result: event.result,
        winnerUserId: event.winnerUserId,
        finishedAt: event.finishedAt,
        currentTurnUserId: null,
        pendingDrawOfferedByUserId: null,
        pendingDrawOfferedAt: null,
    };
}
