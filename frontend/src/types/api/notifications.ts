import type { Guid, IsoDateTime, PageQuery } from './common';

import type { GameInviteStatus, NotificationType } from './enums';

export interface Notification {
    id: Guid;
    type: NotificationType;
    title: string;
    message: string;
    relatedEntityId: Guid | null;
    createdAt: IsoDateTime;
    readAt: IsoDateTime | null;
}

export interface NotificationListQuery extends PageQuery {
    unreadOnly?: boolean;
}

export interface UnreadCountResponse {
    unreadCount: number;
}

export interface GameInvite {
    id: Guid;
    inviterUserId: Guid;
    inviterUsername: string;
    inviterDisplayName: string;
    inviterAvatarUrl: string;
    roomId: Guid;
    status: GameInviteStatus;
    createdAt: IsoDateTime;
    expiresAt: IsoDateTime | null;
}
