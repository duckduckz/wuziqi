namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record LeaderboardEntryReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int Rating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws);


public sealed record GameHistoryItemReadModel(
    Guid GameId,
    Guid RoomId,
    Guid OpponentUserId,
    string OpponentUsername,
    string OpponentDisplayName,
    bool PlayedBlack,
    GameResult? Result,
    Guid? WinnerUserId,
    int MoveCount,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt)
{
    public string OpponentAvatarUrl { get; init; }

    public bool IsPublicReplay { get; init; }
}


public sealed record UserSearchReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int? Rating)
{
    public bool IsInRoom { get; init; }
    public bool IsPlaying { get; init; }
    public Guid? CurrentRoomId { get; init; }
    public Guid? CurrentGameId { get; init; }
    public RoomStatus? CurrentRoomStatus { get; init; }
}

public sealed record PlayerActivityReadModel(
    Guid UserId,
    Guid RoomId,
    RoomStatus RoomStatus,
    RoomVisibility RoomVisibility,
    bool AllowSpectators,
    Guid? ActiveGameId);

public sealed record OnlinePlayerReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl
)
{
    public PresenceStatus PresenceStatus { get; init; }
        = PresenceStatus.Online;
    public bool IsGuest { get; init; }
}
