import type { Guid } from './common';

export type MatchmakingStatus =
    | 'idle'
    | 'searching'
    | 'matched';

export interface MatchmakingSnapshot {
    status: MatchmakingStatus;
    roomId: Guid | null;
    gameId: Guid | null;
    matchCreated: boolean;
}
