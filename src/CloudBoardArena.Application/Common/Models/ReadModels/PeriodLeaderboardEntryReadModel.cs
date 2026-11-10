namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record PeriodLeaderboardEntryReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int CurrentRating,
    int GamesPlayed,
    int Wins,
    int Losses,
    int Draws);