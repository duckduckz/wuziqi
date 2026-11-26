import type { Guid, IsoDateTime, PageQuery } from './common';
import type { GameResult, PresenceStatus, RoomStatus } from './enums';


export interface PlayerStatistics {
    userId: Guid;
    rating: number;
    gamesPlayed: number;
    wins: number;
    losses: number;
    draws: number;
    winRatePercent: number;
}

export interface PlayerProfile {
    userId: Guid;
    userName: string;
    displayName: string;
    avatarUrl: string;
    bio: string | null;
    stats: PlayerStatistics;
    createdAt: IsoDateTime | null;
    updatedAt: IsoDateTime | null;
    isInRoom: boolean;
    isPlaying: boolean;
    currentRoomId: Guid | null;
    currentGameId: Guid | null;
    currentRoomStatus: RoomStatus | null;
    presenceStatus?: PresenceStatus;
    canViewMatchHistory?: boolean;
    canViewRatingHistory?: boolean;
}

export interface UpdatePlayerProfileRequest {
    displayName: string | null;
    bio: string | null;
    avatarUrl: string | null;
}

export interface UserSearchResult {
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    rating: number | null;
    isInRoom: boolean;
    isPlaying: boolean;
    currentRoomId: Guid | null;
    currentGameId: Guid | null;
    currentRoomStatus: RoomStatus | null;
}

export interface OnlinePlayer {
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    presenceStatus: PresenceStatus;
    isGuest: boolean;
}

export interface PlayerSearchQuery extends PageQuery {
    q: string;
}

export interface OnlinePlayersQuery extends PageQuery {
    friendsOnly?: boolean;
}

export interface GameHistoryItem {
    gameId: Guid;
    roomId: Guid;
    opponentUserId: Guid;
    opponentUsername: string;
    opponentDisplayName: string;
    playedBlack: boolean;
    result: GameResult | null;
    winnerUserId: Guid | null;
    moveCount: number;
    startedAt: IsoDateTime;
    finishedAt: IsoDateTime | null;
    opponentAvatarUrl?: string | null;
    isPublicReplay?: boolean;
}

export interface RatingHistoryPoint {
    gameId: Guid;
    oldRating: number;
    newRating: number;
    change: number;
    changedAt: IsoDateTime;
}

export interface GameHistoryQuery extends PageQuery {
    from?: IsoDateTime;
    to?: IsoDateTime;
}