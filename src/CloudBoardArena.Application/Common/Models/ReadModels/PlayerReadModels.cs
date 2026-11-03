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
    DateTimeOffset? FinishedAt);


public sealed record UserSearchReadModel(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl,
    int? Rating);
