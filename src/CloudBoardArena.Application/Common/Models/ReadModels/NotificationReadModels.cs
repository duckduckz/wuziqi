namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record NotificationReadModel(
    Guid Id,
    NotificationType Type,
    string Title,
    string Message,
    Guid? RelatedEntityId,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ReadAt);


public sealed record GameInviteReadModel(
    Guid Id,
    Guid InviterUserId,
    string InviterUsername,
    string InviterDisplayName,
    string InviterAvatarUrl,
    Guid RoomId,
    GameInviteStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ExpiresAt);

public sealed record GameInviteParticipantsReadModel(
    Guid InviterUserId,
    Guid InviteeUserId,
    Guid RoomId);


public sealed record SentGameInviteReadModel(
    Guid Id,
    Guid InviteeUserId,
    string InviteeUsername,
    string InviteeDisplayName,
    string InviteeAvatarUrl,
    Guid RoomId,
    GameInviteStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ExpiresAt,
    DateTimeOffset? RespondedAt);

