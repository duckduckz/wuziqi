import type { Guid, IsoDateTime } from './common';

import type { AiDifficulty, AiMatchResult, GameStatus } from './enums';

export interface AiMove {
    id: Guid;
    moveNumber: number;
    isBot: boolean;
    row: number;
    column: number;
    createdAt: IsoDateTime;
}

export interface AiMatch {
    id: Guid;
    userId: Guid;
    difficulty: AiDifficulty;
    status: GameStatus;
    result: AiMatchResult | null;
    lastMoveNumber: number;
    startedAt: IsoDateTime;
    finishedAt: IsoDateTime | null;
    moves: AiMove[];
}

export interface AiMatchSummary {
    id: Guid;
    difficulty: AiDifficulty;
    status: GameStatus;
    result: AiMatchResult | null;
    lastMoveNumber: number;
    startedAt: IsoDateTime;
    finishedAt: IsoDateTime | null;
}

export interface CreateAiGameRequest {
    difficulty: AiDifficulty;
}

export interface PlaceAiMoveRequest {
    row: number;
    column: number;
    expectedMoveNumber: number;
}

