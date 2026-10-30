namespace CloudBoardArena.Application.Common.Models;

public sealed record PresenceSnapshot(
    Guid UserId,
    PresenceStatus Status,
    DateTimeOffset? LastSeenAt
);
