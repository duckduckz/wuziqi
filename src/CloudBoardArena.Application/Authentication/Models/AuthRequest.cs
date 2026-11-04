namespace CloudBoardArena.Application.Authentication.Models;

public sealed record RegisterAuthRequest(
    string UserName,
    string Email,
    string Password
);

public sealed record LoginAuthRequest(
    string UserNameOrEmail,
    string Password
);
