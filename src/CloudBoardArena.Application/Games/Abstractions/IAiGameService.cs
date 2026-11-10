namespace CloudBoardArena.Application.Games.Abstractions;

public interface IAiGameService
{
    Task<AiMatchReadModel> CreateAsync(
        AiDifficulty difficulty,
        CancellationToken ct = default);

    Task<AiMatchReadModel> GetAsync(
        Guid aiMatchId,
        CancellationToken ct = default);

    Task<AiMatchReadModel> PlaceMoveAsync(
        Guid aiMatchId,
        int row,
        int column,
        int expectedMoveNumber,
        CancellationToken cancellationToken = default);

    Task<AiMatchReadModel> ResignAsync(
        Guid aiMatchId,
        CancellationToken ct = default);

    Task<IReadOnlyList<AiMatchSummaryReadModel>>
        GetRecentAsync(
            int take,
            CancellationToken ct = default);
}