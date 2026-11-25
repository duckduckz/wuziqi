import type { Guid, IsoDateTime } from './common';
import type { GameResult,GameStatus } from './enums';

// MoveReadModel
export interface GameMove {
    id: Guid;
    playerUserId: Guid;
    moveNumber: number;
    row: number;
    column: number;
    createdAt: IsoDateTime;
}


// GameDetailsReadModel
export interface GameDetails {
    gameId: Guid;
    roomId: Guid;
    blackPlayerId: Guid;
    whitePlayerId: Guid;
    currentTurnUserId: Guid | null;
    status: GameStatus;
    result: GameResult | null;
    winnerUserId: Guid | null;
    startedAt: IsoDateTime;
    finishedAt: IsoDateTime | null;
    lastMoveNumber: number;
    moves: GameMove[];
    pendingDrawOfferedByUserId: Guid | null;
    pendingDrawOfferedAt: IsoDateTime | null;
    isCasual?: boolean;
}


// PlaceMoveRequest

export interface PlaceMoveRequest {
    row: number;
    column: number;
}


// PlaceMoveResult
export interface PlaceMoveResult {
    gameId: Guid;
    move: GameMove;
    status: GameStatus;
    currentTurnUserId: Guid | null;
    result: GameResult | null;
    winnerUserId: Guid | null;
    lastMoveNumber: number;
}
