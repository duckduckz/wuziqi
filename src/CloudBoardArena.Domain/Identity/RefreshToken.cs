namespace CloudBoardArena.Domain.Identity;

public sealed class RefreshToken
{
    public Guid Id { get; private set; }

    public Guid UserId { get; private set; }

    public string TokenHash { get; private set; } = string.Empty;

    public DateTimeOffset ExpiresAt { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? RevokedAt { get; private set; }

    public Guid? ReplacedByTokenId { get; private set; }

    public string DeviceInfo { get; private set; }

    public string IpAddress { get; private set; }
    public string SessionVersion { get; private set; }

    private RefreshToken()
    {

    }

    public RefreshToken(
        Guid id,
        Guid userId,
        string tokenHash,
        DateTimeOffset expiresAt,
        DateTimeOffset createdAt,
        string deviceInfo = null,
        string ipAddress = null,
        string sessionVersion = null)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "refresh token id cannot be empty",
                nameof(id));
        }

        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "user id cannot be empty",
                nameof(userId));
        }

        if (string.IsNullOrWhiteSpace(tokenHash))
        {
            throw new ArgumentException(
                "token hash cannot be empty",
                nameof(tokenHash));
        }

        if (expiresAt <= createdAt)
        {
            throw new ArgumentException(
                "refresh token expiration must be after its creation time",
                nameof(expiresAt));
        }

        Id = id;
        UserId = userId;
        TokenHash = tokenHash;
        ExpiresAt = expiresAt;
        CreatedAt = createdAt;
        DeviceInfo = deviceInfo;
        IpAddress = ipAddress;
        SessionVersion = sessionVersion;
    }

    public bool IsExpired(DateTimeOffset now)
    {
        return ExpiresAt <= now;
    }

    public bool IsActive(DateTimeOffset now)
    {
        return RevokedAt is null
            && !IsExpired(now);
    }

    public void Revoke(DateTimeOffset now)
    {
        if (RevokedAt is not null)
        {
            return;
        }
        RevokedAt = now;
    }

    public void ReplacedWith(
        Guid newTokenId,
        DateTimeOffset now
    )
    {
        if (newTokenId == Guid.Empty)
        {
            throw new ArgumentException(
                "replacement token id cannot be empty",
                nameof(newTokenId)
            );
        }

        if (newTokenId == Id)
        {
            throw new InvalidOperationException("a refresh token cannot replace itself");
        }

        if (!IsActive(now))
        {
            throw new InvalidOperationException(
                "Only an active refresh token can be replaced"
            );
        }

        ReplacedByTokenId = newTokenId;
        Revoke(now);
    }
}
