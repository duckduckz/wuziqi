namespace CloudBoardArena.Application.Authentication.Invitations.Models;

public sealed record GameInviteResult(
    Guid Id,
    Guid InviterUserId,
    Guid InviteeUserId,
    Guid RoomId,
    GameInviteStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ExpiresAt,
    DateTimeOffset? RespondedAt
);

public sealed record AcceptedInviteResult(
    Guid InviteId,
    Guid RoomId,
    Guid? GameId);
