namespace CloudBoardArena.Application.Rooms.Models;

public sealed record CreateRoomCommand(
    string Name,
    RoomVisibility Visibility,
    bool AllowSpectators,
    string Password
);

public sealed record UpdateRoomSettingsCommand(
    string Name,
    RoomVisibility Visibility,
    bool AllowSpectators,
    string Password);

public sealed record JoinRoomCommand(string Password);

public sealed record RoomMemberResult(
    Guid UserId,
    string UserName,
    string DisplayName,
    bool IsHost,
    DateTimeOffset JoinedAt
);

public sealed record RoomDetailsResult(
    Guid Id,
    string Name,
    Guid HostUserId,
    RoomVisibility Visibility,
    RoomStatus Status,
    bool AllowSpectators,
    bool HasPassword,
    int PlayerCount,
    int MaxPlayers,
    IReadOnlyList<RoomMemberResult> Players,
    Guid? GameId,
    DateTimeOffset CreatedAt,
    DateTimeOffset? StartedAt,
    DateTimeOffset? FinishedAt,
    DateTimeOffset? ClosedAt
)
{
    public int SpectatorCount { get; init; }
}
