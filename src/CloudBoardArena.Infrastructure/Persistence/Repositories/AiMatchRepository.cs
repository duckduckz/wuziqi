namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class AiMatchRepository : IAiMatchRepository
{
    private readonly ApplicationDbContext _dbContext;

    public AiMatchRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // Get match by ID.
    public async Task<AiMatch?> GetAsync(
        Guid id,
        CancellationToken ct = default)
    {
        return await _dbContext.AiMatches
            .AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.Id == id,
                ct);
    }

    // Lock one AI match for the duration of a transaction.
    public async Task<AiMatch?> GetForUpdateAsync(
        Guid id,
        CancellationToken ct = default)
    {
        return await _dbContext.AiMatches
            .FromSqlInterpolated($"""
                SELECT *
                FROM "AiMatches"
                WHERE "Id" = {id}
                FOR UPDATE
                """)
            .SingleOrDefaultAsync(ct);
    }

    // Return all moves in their original order.
    public async Task<IReadOnlyList<AiMove>> GetMovesAsync(
        Guid aiMatchId,
        CancellationToken ct = default)
    {
        return await _dbContext.AiMoves
            .AsNoTracking()
            .Where(x => x.AiMatchId == aiMatchId)
            .OrderBy(x => x.MoveNumber)
            .ToListAsync(ct);
    }

    // Create a new AI match.
    public async Task AddMatchAsync(
        AiMatch match,
        CancellationToken ct = default)
    {
        await _dbContext.AiMatches.AddAsync(
            match, ct);
    }

    // Add one move.
    public async Task AddMoveAsync(
        AiMove move,
        CancellationToken ct = default)
    {
        await _dbContext.AiMoves.AddAsync(
            move, ct);
    }

    // Return the current player's recent AI matches.
    public async Task<IReadOnlyList<AiMatchSummaryReadModel>>
        GetRecentAsync(
            Guid userId,
            int take,
            CancellationToken ct = default)
    {
        return await _dbContext.AiMatches
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.StartedAt)
            .ThenByDescending(x => x.Id)
            .Take(take)
            .Select(x => new AiMatchSummaryReadModel(
                x.Id,
                x.Difficulty,
                x.Status,
                x.Result,
                x.LastMoveNumber,
                x.StartedAt,
                x.FinishedAt))
            .ToListAsync(ct);
    }
}