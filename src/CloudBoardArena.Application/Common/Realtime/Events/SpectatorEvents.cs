namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record SpectatorJoinedEventDto(
    Guid GameId,
    Guid UserId,
    int SpectatorCount,
    DateTimeOffset JoinedAt
);

public sealed record SpectatorLeftEventDto(
    Guid GameId,
    Guid UserId,
    int SpectatorGount,
    DateTimeOffset LeftAt
);
