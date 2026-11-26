import type { Guid, PageQuery } from './common';
import type { PresenceStatus } from './enums';

export interface LeaderboardPlayer {
    position: number;
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    rating: number;
    gamesPlayed: number;
    wins: number;
    losses: number;
    draws: number;
}

export interface RankedLeaderboardPlayer
    extends LeaderboardPlayer {
    ratingChange: number;
    winRatePercent: number;
    presenceStatus?: PresenceStatus | null;
}

export interface PeriodLeaderboardPlayer {
    position: number;
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    currentRating: number;
    gamesPlayed: number;
    wins: number;
    losses: number;
    draws: number;
    presenceStatus?: PresenceStatus | null;
}

export type LeaderboardScope =
    | 'all'
    | 'friends';

export type LeaderboardPeriod =
    | 'week'
    | 'month'
    | 'year';

export interface LeaderboardQuery extends PageQuery {
    q?: string;
    friendsOnly?: boolean;
    date?: string;
}

export interface PeriodLeaderboardQuery extends PageQuery {
    period: string;
}