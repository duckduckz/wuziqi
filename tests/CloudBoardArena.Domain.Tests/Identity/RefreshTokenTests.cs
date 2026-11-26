using CloudBoardArena.Domain.Identity;

namespace CloudBoardArena.Domain.Tests.Identity;

public sealed class RefreshTokenTests
{
    private static readonly DateTimeOffset Now =
        new(2026, 11, 26, 12, 0, 0, TimeSpan.Zero);

    private static RefreshToken CreateToken(
        string? sessionVersion = null)
    {
        return new RefreshToken(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "test-token-hash",
            Now.AddDays(30),
            Now,
            sessionVersion: sessionVersion);
    }

    [Fact]
    public void Constructor_StoresSessionVersion()
    {
        var sessionVersion = new string('A', 64);

        var token = CreateToken(sessionVersion);

        Assert.Equal(
            sessionVersion,
            token.SessionVersion);
    }

    [Fact]
    public void Constructor_AllowsNullSessionVersion()
    {
        var token = CreateToken();

        Assert.Null(token.SessionVersion);
    }

    [Fact]
    public void Constructor_StoresTokenDetails()
    {
        var id = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var expiresAt = Now.AddDays(30);
        var sessionVersion = new string('B', 64);

        var token = new RefreshToken(
            id,
            userId,
            "test-token-hash",
            expiresAt,
            Now,
            "Test Browser",
            "127.0.0.1",
            sessionVersion);

        Assert.Equal(id, token.Id);
        Assert.Equal(userId, token.UserId);
        Assert.Equal("test-token-hash", token.TokenHash);
        Assert.Equal(expiresAt, token.ExpiresAt);
        Assert.Equal(Now, token.CreatedAt);
        Assert.Equal("Test Browser", token.DeviceInfo);
        Assert.Equal("127.0.0.1", token.IpAddress);
        Assert.Equal(sessionVersion, token.SessionVersion);
    }

    [Fact]
    public void Constructor_CreatesUnrevokedToken()
    {
        var token = CreateToken();

        Assert.Null(token.RevokedAt);
        Assert.Null(token.ReplacedByTokenId);
    }

    [Fact]
    public void Constructor_RejectsEmptyTokenId()
    {
        Assert.Throws<ArgumentException>(() =>
            new RefreshToken(
                Guid.Empty,
                Guid.NewGuid(),
                "test-token-hash",
                Now.AddDays(30),
                Now));
    }

    [Fact]
    public void Constructor_RejectsEmptyUserId()
    {
        Assert.Throws<ArgumentException>(() =>
            new RefreshToken(
                Guid.NewGuid(),
                Guid.Empty,
                "test-token-hash",
                Now.AddDays(30),
                Now));
    }

    [Theory]
    [InlineData("")]
    [InlineData(" ")]
    public void Constructor_RejectsInvalidTokenHash(
        string tokenHash)
    {
        Assert.Throws<ArgumentException>(() =>
            new RefreshToken(
                Guid.NewGuid(),
                Guid.NewGuid(),
                tokenHash,
                Now.AddDays(30),
                Now));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Constructor_RejectsInvalidExpiration(
        int expirationDays)
    {
        Assert.Throws<ArgumentException>(() =>
            new RefreshToken(
                Guid.NewGuid(),
                Guid.NewGuid(),
                "test-token-hash",
                Now.AddDays(expirationDays),
                Now));
    }

    [Fact]
    public void Revoke_SetsRevokedAt()
    {
        var token = CreateToken();

        var revokedAt = Now.AddHours(1);

        token.Revoke(revokedAt);

        Assert.Equal(
            revokedAt,
            token.RevokedAt);
    }

    [Fact]
    public void Revoke_PreservesSessionVersion()
    {
        var sessionVersion = new string('C', 64);

        var token = CreateToken(sessionVersion);

        token.Revoke(Now.AddHours(1));

        Assert.Equal(
            sessionVersion,
            token.SessionVersion);
    }
}