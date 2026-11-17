
export const RoomStatus = {
    Waiting: 0,
    Playing: 1,
    Finished: 2,
    Closed: 3,
} as const;

export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];

export const RoomVisibility = {
    Public: 0,
    Private: 1,
} as const;

export type RoomVisibility = (typeof RoomVisibility)[keyof typeof RoomVisibility];

export const GameStatus = {
    Active: 0,
    Finished: 1,
} as const;

export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus];

export const GameResult = {
    BlackWin: 0,
    WhiteWin: 1,
    Draw: 2,
    Forfeit: 3,
} as const;

export type GameResult = (typeof GameResult)[keyof typeof GameResult];

export const FriendRequestStatus = {
    Pending: 0,
    Accepted: 1,
    Declined: 2,
    Cancelled: 3,
} as const;

export type FriendRequestStatus = (typeof FriendRequestStatus)[keyof typeof FriendRequestStatus];

export const PresenceStatus = {
    Offline: 0,
    Online: 1,
    InLobby: 2,
    InRoom: 3,
    Playing: 4,
} as const;

export type PresenceStatus = (typeof PresenceStatus)[keyof typeof PresenceStatus];

export const NotificationType = {
    FriendRequestReceived: 0,
    FriendRequestAccepted: 1,
    PrivateMessageReceived: 2,
    GameInviteReceived: 3,
    GameInviteAccepted: 4,
} as const;

export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const GameInviteStatus = {
    Pending: 0,
    Accepted: 1,
    Declined: 2,
    Cancelled: 3,
    Expired: 4,
} as const;

export type GameInviteStatus = (typeof GameInviteStatus)[keyof typeof GameInviteStatus];

export const AiDifficulty = {
    Beginner: 0,
    Intermediate: 1,
    Advanced: 2,
} as const;

export type AiDifficulty = (typeof AiDifficulty)[keyof typeof AiDifficulty];

export const AiMatchResult = {
    PlayerWon: 0,
    BotWon: 1,
    Draw: 2,
    PlayerResigned: 3,
} as const;

export type AiMatchResult = (typeof AiMatchResult)[keyof typeof AiMatchResult];

export const ReportStatus = {
    Open: 0,
    Reviewed: 1,
    Resolved: 2,
    Dismissed: 3,
} as const;

export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];

export const ReportTargetType = {
    User: 0,
    LobbyMessage: 1,
    PrivateMessage: 2,
    GameMessage: 3,
} as const;

export type ReportTargetType = (typeof ReportTargetType)[keyof typeof ReportTargetType];
