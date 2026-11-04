namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class RefreshTokenRepository
    : IRefreshTokenRepository
{
    private readonly ApplicationDbContext _dbContext;

    public RefreshTokenRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<RefreshToken?> GetByIdAsync(
        Guid tokenId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RefreshTokens
            .SingleOrDefaultAsync(
                token => token.Id == tokenId,
                cancellationToken);
    }


    public async Task<RefreshToken?> GetByTokenHashAsync(
        string tokenHash,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.RefreshTokens
            .SingleOrDefaultAsync(
                token => token.TokenHash == tokenHash,
                cancellationToken);
    }

    public async Task<RefreshToken?> GetByTokenHashForUpdateAsync(
        string tokenHash,
        CancellationToken cancellationToken = default
    )
    {
        return await _dbContext.RefreshTokens.FromSqlInterpolated(
            $"""
            SELECT *
            FROM "RefreshTokens"
            WHERE "TokenHash" = {tokenHash}
            FOR UPDATE
            """
        ).SingleOrDefaultAsync(cancellationToken);
    }


    public async Task<IReadOnlyList<RefreshToken>>
        GetActiveByUserAsync(
            Guid userId,
            DateTimeOffset now,
            CancellationToken cancellationToken = default)
    {
        return await _dbContext.RefreshTokens
            .Where(token =>
                token.UserId == userId
                && token.RevokedAt == null
                && token.ExpiresAt > now)
            .ToListAsync(cancellationToken);
    }


    public async Task AddAsync(
        RefreshToken refreshToken,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.RefreshTokens.AddAsync(
            refreshToken,
            cancellationToken);
    }
}
