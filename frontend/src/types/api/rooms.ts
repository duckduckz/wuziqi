import type { Guid, IsoDateTime, PageQuery } from './common';
import type { RoomStatus, RoomVisibility } from './enums';

// GET /api/rooms 
// RoomListItemReadModel
export interface RoomListItem {
    roomId: Guid;
    name: string;
    hostUserId: Guid;
    hostUserName: string;
    hostDisplayName: string;
    visibility: RoomVisibility;
    status: RoomStatus;
    allowSpectators: boolean;
    playerCount: number;
    createdAt: IsoDateTime;
    hasPassword: boolean;
    maxPlayers: number;
    spectatorCount: number;
    gameId: Guid | null;
}

// RoomMemberResult
export interface RoomMember {
    userId: Guid;
    userName: string;
    displayName: string;
    isHost: boolean;
    joinedAt: IsoDateTime;
}

// RoomDetailsResult
export interface RoomDetails {
    id: Guid;
    name: string;
    hostUserId: Guid;
    visibility: RoomVisibility;
    status: RoomStatus;
    allowSpectators: boolean;
    hasPassword: boolean;
    playerCount: number;
    maxPlayers: number;
    players: RoomMember[];
    gameId: Guid | null;
    createdAt: IsoDateTime;
    startedAt: IsoDateTime | null;
    finishedAt: IsoDateTime | null;
    closedAt: IsoDateTime | null;
    spectatorCount: number;
    isQuickMatch: boolean;
}

export interface RoomListQuery extends PageQuery {
    status?: RoomStatus;
    visibility?: RoomVisibility;
}

export interface CreateRoomRequest {
    name: string;
    visibility: RoomVisibility;
    allowSpectators: boolean;
    password?: string | null;
}

export interface JoinRoomRequest {
    password?: string | null;
}

export type UpdateRoomSettingsRequest = CreateRoomRequest;