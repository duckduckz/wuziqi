namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record PresenceChangedEventDto(
    Guid UserId,
    PresenceStatus Status,
    DateTimeOffset? LastSeenAt,
    DateTimeOffset ChangedAt

);
