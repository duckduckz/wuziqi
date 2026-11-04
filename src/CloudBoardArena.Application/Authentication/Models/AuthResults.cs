namespace CloudBoardArena.Application.Authentication.Models;

public sealed record AuthUserResult(
    Guid UserId,
    string UserName,
    string Email,
    IReadOnlyList<string> Roles
);

public sealed record AuthSessionResult(
    AuthUserResult User,
    string AccessToken,
    DateTimeOffset AccessTokenExpiresAt,
    string RefreshToken,
    DateTimeOffset RefreshTokenExpiresAt
);
