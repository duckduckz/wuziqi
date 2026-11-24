import type {
    Guid,
    IsoDateTime,
    GameResult,
    NotificationType,
    PresenceStatus,
    RoomStatus,
    RoomVisibility,
} from '@/types/api';

export type HubName =
    | 'user'
    | 'lobby'
    | 'game'
    | 'presence';

export interface RealtimeUser {
    userId: Guid;
    username: string;
    displayName: string;
    avatarUrl: string;
}

export interface RatingChange {
    userId: Guid;
    oldRating: number;
    newRating: number;
}

export interface PresenceSnapshot {
    userId: Guid;
    status: PresenceStatus;
    lastSeenAt: IsoDateTime | null;
}

export type FriendsPresenceSnapshot =
    Record<Guid, PresenceSnapshot>;

// Room events

export interface RoomCreatedEvent {
    roomId: Guid;
    name: string;
    host: RealtimeUser;
    status: RoomStatus;
    visibility: RoomVisibility;
    playerCount: number;
    maxPlayers: number;
    spectatorCount: number;
    createdAt: IsoDateTime;
}

export interface RoomUpdatedEvent {
    roomId: Guid;
    status: RoomStatus;
    playerCount: number;
    spectatorCount: number;
    gameId: Guid | null;
    hostUserId: Guid;
    updatedAt: IsoDateTime | null;
}

export interface RoomClosedEvent {
    roomId: Guid;
    closedAt: IsoDateTime;
}

export interface PlayerJoinedEvent {
    roomId: Guid;
    player: RealtimeUser;
    joinedAt: IsoDateTime;
}

export type PlayerLeaveReason = 0 | 1 | 2;

export interface PlayerLeftEvent {
    roomId: Guid;
    userId: Guid;
    reason: PlayerLeaveReason;
    leftAt: IsoDateTime;
}

// Game events

export interface GameStartedEvent {
    gameId: Guid;
    roomId: Guid;
    blackPlayer: RealtimeUser;
    whitePlayer: RealtimeUser;
    currentTurnUserId: Guid;
    startedAt: IsoDateTime;
}

export interface MovePlacedEvent {
    gameId: Guid;
    moveId: Guid;
    moveNumber: number;
    playerUserId: Guid;
    row: number;
    column: number;
    createdAt: IsoDateTime;
}

export interface TurnChangedEvent {
    gameId: Guid;
    currentTurnUserId: Guid;
    nextMoveNumber: number;
    changedAt: IsoDateTime;
}


export interface GameEndedEvent {
    gameId: Guid;
    result: GameResult;
    winnerUserId: Guid | null;
    finishedAt: IsoDateTime;
    blackPlayer: RatingChange | null;
    whitePlayer: RatingChange | null;
}


export interface DrawOfferChangedEvent {
    gameId: Guid;
    offeredByUserId: Guid | null;
    offeredAt: IsoDateTime | null;
    action: string;
}

// Chat events

export interface LobbyMessageReceivedEvent {
    id: Guid;
    sender: RealtimeUser;
    content: string;
    createdAt: IsoDateTime;
}

export interface RoomMessageReceivedEvent
    extends LobbyMessageReceivedEvent {
    roomId: Guid;
}

export interface GameMessageReceivedEvent
    extends LobbyMessageReceivedEvent {
    gameId: Guid;
}

export interface PrivateMessageEventItem {
    id: Guid;
    senderUserId: Guid;
    content: string;
    createdAt: IsoDateTime;
}

export interface PrivateMessageReceivedEvent {
    conversationId: Guid;
    message: PrivateMessageEventItem;
}

// Notifications

export interface NotificationReceivedEvent {
    id: Guid;
    type: NotificationType;
    title: string;
    message: string;
    relatedEntityId: Guid | null;
    createdAt: IsoDateTime;
    isRead: boolean;
}

export interface UnreadCountsChangedEvent {
    friendRequests: number;
    messages: number;
    notifications: number;
}

// Social events

export interface FriendRequestReceivedEvent {
    friendRequestId: Guid;
    sender: RealtimeUser;
    createdAt: IsoDateTime;
}

export interface FriendRequestAcceptedEvent {
    friendRequestId: Guid;
    friend: RealtimeUser;
    acceptedAt: IsoDateTime;
}

export interface FriendListUpdatedEvent {
    changedUserId: Guid;
    updatedAt: IsoDateTime | null;
}

export interface GameInviteReceivedEvent {
    gameInviteId: Guid;
    inviter: RealtimeUser;
    roomId: Guid;
    createdAt: IsoDateTime;
    expiresAt: IsoDateTime;
}

export interface GameInviteAcceptedEvent {
    gameInviteId: Guid;
    roomId: Guid;
    invitee: RealtimeUser;
    acceptedAt: IsoDateTime;
}

// Presence and connection lifecycle

export interface PresenceChangedEvent {
    userId: Guid;
    status: PresenceStatus;
    lastSeenAt: IsoDateTime | null;
    changedAt: IsoDateTime;
}

export interface PlayerDisconnectedEvent {
    gameId: Guid;
    userId: Guid;
    disconnectedAt: IsoDateTime;
    reconnectGracePeriod: boolean;
}

export interface PlayerReconnectedEvent {
    gameId: Guid;
    userId: Guid;
    reconnectedAt: IsoDateTime;
}

export interface SpectatorJoinedEvent {
    gameId: Guid;
    userId: Guid;
    spectatorCount: number;
    joinedAt: IsoDateTime;
}

export interface SpectatorLeftEvent {
    gameId: Guid;
    userId: Guid;
    spectatorCount: number;
    leftAt: IsoDateTime;
}

// Event name -> payload type

export interface HubEventMap {
    RoomCreated: RoomCreatedEvent;
    RoomUpdated: RoomUpdatedEvent;
    RoomClosed: RoomClosedEvent;
    PlayerJoined: PlayerJoinedEvent;
    PlayerLeft: PlayerLeftEvent;

    GameStarted: GameStartedEvent;
    MovePlaced: MovePlacedEvent;
    TurnChanged: TurnChangedEvent;
    GameEnded: GameEndedEvent;
    DrawOfferChanged: DrawOfferChangedEvent;

    LobbyMessageReceived: LobbyMessageReceivedEvent;
    RoomMessageReceived: RoomMessageReceivedEvent;
    GameMessageReceived: GameMessageReceivedEvent;
    PrivateMessageReceived: PrivateMessageReceivedEvent;

    NotificationReceived: NotificationReceivedEvent;
    UnreadCountsChanged: UnreadCountsChangedEvent;

    FriendRequestReceived: FriendRequestReceivedEvent;
    FriendRequestAccepted: FriendRequestAcceptedEvent;
    FriendListUpdated: FriendListUpdatedEvent;
    GameInviteReceived: GameInviteReceivedEvent;
    GameInviteAccepted: GameInviteAcceptedEvent;

    PresenceChanged: PresenceChangedEvent;
    PlayerDisconnected: PlayerDisconnectedEvent;
    PlayerReconnected: PlayerReconnectedEvent;
    SpectatorJoined: SpectatorJoinedEvent;
    SpectatorLeft: SpectatorLeftEvent;
}

export type HubEventName = keyof HubEventMap;
