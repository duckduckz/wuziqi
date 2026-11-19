namespace CloudBoardArena.Application.Common.Abstractions;

public interface IGameRepository
{
    Task<Game> GetByIdAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<Game> GetForMoveAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<GameDetailsReadModel> GetWithMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Move>> GetMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default);

    Task<Game> GetLatestByRoomIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default
    );

    Task<Game> GetActiveByRoomIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default
    );

    Task<bool> CellExistsAsync(
        Guid gameId,
        int row,
        int column,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        Game game,
        CancellationToken cancellationToken = default);

    Task AddMoveAsync(
        Move move,
        CancellationToken cancellationToken = default);

    Task<Guid?> GetRoomIdAsync(
        Guid gameId,
        CancellationToken cancellationToken = default
    );
}
