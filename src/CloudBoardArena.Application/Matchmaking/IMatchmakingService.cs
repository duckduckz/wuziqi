namespace CloudBoardArena.Application.Matchmaking;

public sealed record MatchmakingSnapshot(
    string Status,
    Guid? RoomId,
    Guid? GameId,
    bool MatchCreated = false);

public interface IMatchmakingService
{
    Task<MatchmakingSnapshot> StartSearchAsync(
        CancellationToken ct = default);

    Task<MatchmakingSnapshot> GetStatusAsync(
        CancellationToken ct = default);

    Task<MatchmakingSnapshot> CancelSearchAsync(
        CancellationToken ct = default);
}