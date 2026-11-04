namespace CloudBoardArena.Application.Common.Abstractions;

public interface IRefreshTokenRepository
{
    Task<RefreshToken> GetByIdAsync(
        Guid tokenId,
        CancellationToken cancellationToken = default);

    Task<RefreshToken> GetByTokenHashAsync(
        string tokenHash,
        CancellationToken cancellationToken = default);

    Task<RefreshToken> GetByTokenHashForUpdateAsync(
        string tokenHash,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<RefreshToken>> GetActiveByUserAsync(
        Guid userId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        RefreshToken refreshToken,
        CancellationToken cancellationToken = default);
}
