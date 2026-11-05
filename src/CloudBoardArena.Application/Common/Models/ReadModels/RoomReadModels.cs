namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record RoomListItemReadModel(
    Guid RoomId,
    string Name,
    Guid HostUserId,
    string HostUserName,
    string HostDisplayName,
    RoomVisibility Visibility,
    RoomStatus Status,
    bool AllowSpectators,
    int PlayerCount,
    DateTimeOffset CreatedAt,
    bool HasPassword,
    int MaxPlayers);
