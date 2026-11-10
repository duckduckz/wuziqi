namespace CloudBoardArena.Application.Games.Abstractions;

public interface IGameService
{
    Task<GameDetailsReadModel> GetGameAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MoveReadModel>> GetMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<PlaceMoveResult> PlaceMoveAsync(
        Guid gameId,
        PlaceMoveCommand command,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> ResignAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> OfferDrawAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> AcceptDrawAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> DeclineDrawAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> CancelDrawAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);
}
