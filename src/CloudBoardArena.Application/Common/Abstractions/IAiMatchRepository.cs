namespace CloudBoardArena.Application.Common.Abstractions;

public interface IAiMatchRepository
{
    Task<AiMatch> GetAsync(
        Guid id,
        CancellationToken ct = default);

    Task<AiMatch> GetForUpdateAsync(
        Guid id,
        CancellationToken ct = default);

    Task<IReadOnlyList<AiMove>> GetMovesAsync(
        Guid aiMatchId,
        CancellationToken ct = default);

    Task AddMatchAsync(
        AiMatch match,
        CancellationToken ct = default);

    Task AddMoveAsync(
        AiMove move,
        CancellationToken ct = default);

    Task<IReadOnlyList<AiMatchSummaryReadModel>>
        GetRecentAsync(
            Guid userId,
            int take,
            CancellationToken ct = default);
}