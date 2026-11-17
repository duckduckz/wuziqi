import type { Guid, IsoDateTime} from './common';

import type { FriendRequestStatus, PresenceStatus } from './enums';

export interface Friend {
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    friendsSince: IsoDateTime;
    presenceStatus: PresenceStatus;
    lastSeenAt: IsoDateTime | null;
}

export interface FriendRequest {
    requestId: Guid;
    otherUserId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    status: FriendRequestStatus;
    createdAt: IsoDateTime;
    respondedAt: IsoDateTime | null;
}

export interface SendFriendRequestRequest {
    receiverUserId: Guid;
}

export interface FriendRequestResult {
    requestId: Guid;
    senderUserId: Guid;
    receiverUserId: Guid;
    status: FriendRequestStatus;
    createdAt: IsoDateTime;
    respondedAt: IsoDateTime | null;
}

export interface BlockedUser {
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
    blockedAt: IsoDateTime;
}

export interface BlockUserRequest {
    blockedUserId: Guid;
}
