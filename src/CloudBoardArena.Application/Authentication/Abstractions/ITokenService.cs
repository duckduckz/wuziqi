namespace CloudBoardArena.Application.Authentication.Abstractions;

public interface ITokenService
{
    AccessTokenResult CreateAccessToken(
        Guid userId,
        string userName,
        string email,
        IReadOnlyCollection<string> roles,
        DateTimeOffset now
    );

    RefreshTokenResult CreateRefreshToken(DateTimeOffset now);

    string HashRefreshToken(string rawToken);
}
