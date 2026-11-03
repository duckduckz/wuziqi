namespace CloudBoardArena.Application.Authentication.Models;

public sealed record AccessTokenResult(
    string AccessToken,
    DateTimeOffset ExpiresAt);


public sealed record RefreshTokenResult(
    string RawToken,
    string TokenHash,
    DateTimeOffset ExpiresAt);
