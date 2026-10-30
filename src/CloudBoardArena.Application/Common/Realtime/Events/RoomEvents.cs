namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record RoomCreatedEventDto(
    Guid RoomId,
    string Name,
    RealtimeUserDto Host,
    RoomStatus Status,
    RoomVisibility Visibility,
    int PlayerCount,
    int MaxPlayers,
    int SpectatorCount,
    DateTimeOffset CreatedAt);


public sealed record RoomUpdatedEventDto(
    Guid RoomId,
    RoomStatus Status,
    int PlayerCount,
    int SpectatorCount,
    Guid? GameId,
    Guid HostUserId,
    DateTimeOffset? UpdatedAt);


public sealed record RoomClosedEventDto(
    Guid RoomId,
    DateTimeOffset ClosedAt);
