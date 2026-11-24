namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class GameRepository : IGameRepository
{
    private readonly ApplicationDbContext _dbContext;

    public GameRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<Game?> GetByIdAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Games
            .SingleOrDefaultAsync(
                game => game.Id == gameId,
                cancellationToken);
    }


    public async Task<Game?> GetForMoveAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        // tracked on purpose for xmin optimistic concurrency.
        return await _dbContext.Games
            .SingleOrDefaultAsync(
                game => game.Id == gameId,
                cancellationToken);
    }


    public async Task<GameDetailsReadModel?> GetWithMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        var game = await _dbContext.Games
            .AsNoTracking()
            .SingleOrDefaultAsync(
                item => item.Id == gameId,
                cancellationToken);

        if (game is null)
        {
            return null;
        }

        var moves = await _dbContext.Moves
            .AsNoTracking()
            .Where(move => move.GameId == gameId)
            .OrderBy(move => move.MoveNumber)
            .Select(move =>
                new MoveReadModel(
                    move.Id,
                    move.PlayerUserId,
                    move.MoveNumber,
                    move.Row,
                    move.Column,
                    move.CreatedAt))
            .ToListAsync(cancellationToken);

        return new GameDetailsReadModel(
            game.Id,
            game.RoomId,
            game.BlackPlayerId,
            game.WhitePlayerId,
            game.CurrentTurnUserId,
            game.Status,
            game.Result,
            game.WinnerUserId,
            game.StartedAt,
            game.FinishedAt,
            game.LastMoveNumber,
            game.IsCasual,
            moves)
        {
            PendingDrawOfferedByUserId = game.PendingDrawOfferedByUserId,
            PendingDrawOfferedAt = game.PendingDrawOfferedAt,
            IsCasual = game.IsCasual
        };
    }


    public async Task<IReadOnlyList<Move>> GetMovesAsync(
        Guid gameId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Moves
            .AsNoTracking()
            .Where(move => move.GameId == gameId)
            .OrderBy(move => move.MoveNumber)
            .ToListAsync(cancellationToken);
    }


    public async Task<Game?> GetByRoomIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default
    )
    {
        return await _dbContext.Games.SingleOrDefaultAsync(
            game => game.RoomId == roomId,
            cancellationToken
        );
    }

    public async Task<Guid?> GetRoomIdAsync(
        Guid gameId,
        CancellationToken cancellationToken = default
    )
    {
        return await _dbContext.Games
            .AsNoTracking()
            .Where(game => game.Id == gameId)
            .Select(game => (Guid?)game.RoomId)
            .SingleOrDefaultAsync(cancellationToken);
    }


    public async Task<bool> CellExistsAsync(
        Guid gameId,
        int row,
        int column,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Moves
            .AnyAsync(
                move =>
                    move.GameId == gameId
                    && move.Row == row
                    && move.Column == column,
                cancellationToken);
    }


    public async Task AddAsync(
        Game game,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Games.AddAsync(
            game,
            cancellationToken);
    }


    public async Task AddMoveAsync(
        Move move,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Moves.AddAsync(
            move,
            cancellationToken);
    }

    public async Task<Game?> GetLatestByRoomIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Games
            .OrderByDescending(game => game.StartedAt)
            .ThenByDescending(game => game.Id)
            .FirstOrDefaultAsync(
                game => game.RoomId == roomId,
                cancellationToken);
    }

    public async Task<Game?> GetActiveByRoomIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Games
            .SingleOrDefaultAsync(
                game =>
                    game.RoomId == roomId &&
                    game.Status == GameStatus.Active,
                cancellationToken);
    }
}
