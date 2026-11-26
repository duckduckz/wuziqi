namespace CloudBoardArena.Application.Players.Models;

public sealed record UpdatePlayerProfileCommand(
    string DisplayName,
    string Bio,
    string AvatarUrl);


public sealed record PlayerStatisticsResult(
    Guid UserId,
    int Rating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws,
    double WinRatePercent);


public sealed record PlayerProfileResult(
    Guid UserId,
    string UserName,
    string DisplayName,
    string AvatarUrl,
    string Bio,
    PlayerStatisticsResult Stats,
    DateTimeOffset? CreatedAt,
    DateTimeOffset? UpdatedAt)
{
    public bool IsInRoom { get; init; }
    public bool IsPlaying { get; init; }
    public Guid? CurrentRoomId { get; init; }
    public Guid? CurrentGameId { get; init; }
    public RoomStatus? CurrentRoomStatus { get; init; }

    public PresenceStatus PresenceStatus { get; init; }
    public bool CanViewMatchHistory { get; init; } = true;

    public bool CanViewRatingHistory { get; init; } = true;
}


public sealed record LeaderboardPlayerResult(
    int Position,
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int Rating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws);


public sealed record PeriodLeaderboardPlayerResult(
    int Position,
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int CurrentRating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws)
{
    public PresenceStatus? PresenceStatus { get; init; }
}

public sealed record RankedLeaderboardPlayerResult(
    int Position,
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int Rating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws,
    int RatingChange)
{
    public double WinRatePercent =>
        GamesPlayed == 0
            ? 0
            : 100.0 * Wins / GamesPlayed;

    public PresenceStatus? PresenceStatus { get; init; }
}