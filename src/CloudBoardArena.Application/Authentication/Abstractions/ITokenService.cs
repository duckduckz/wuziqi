namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface ITokenService
{
    AccessTokenResult CreateAccessToken(
        Guid userId,
        string userName,
        string email,
        IReadOnlyCollection<string> roles,
        DateTimeOffset now,
        string sessionVersion);

    RefreshTokenResult CreateRefreshToken(DateTimeOffset now);

    string HashRefreshToken(string rawToken);
}
