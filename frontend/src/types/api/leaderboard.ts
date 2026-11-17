
import type { Guid, PageQuery } from './common';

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
}

export interface LeaderboardQuery extends PageQuery {}

export interface PeriodLeaderboardQuery extends PageQuery {
    period: string;
}
