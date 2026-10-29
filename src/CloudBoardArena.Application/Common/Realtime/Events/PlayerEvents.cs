namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record PlayerJoinedEventDto(
    Guid RoomId,
    RealtimeUserDto Player,
    DateTimeOffset JoinedAt
);

public sealed record PlayerLeftEventDto(
    Guid RoomId,
    Guid UserId,
    PlayerLeaveReason Reason,
    DateTimeOffset LeftAt
);

public sealed record PlayerDisconnectedEventDto(
    Guid GameId,
    Guid UserId,
    DateTimeOffset DisconnectedAt,
    bool ReconnectGracePeriod
);

public sealed record PlayerReconnectedEventDto(
    Guid GameId,
    Guid UserId,
    DateTimeOffset ReconnectedAt
);
