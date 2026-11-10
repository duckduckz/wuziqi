namespace CloudBoardArena.Api.Contracts.Authentication;

public sealed record RegisterRequest(
    string UserName,
    string Email,
    string Password
);

public sealed record LoginRequest(
    string UserNameOrEmail,
    string Password
);

public sealed record AuthUserResponse(
    Guid Id,
    string UserName,
    string Email,
    IReadOnlyList<string> Roles
);

public sealed record AuthResponse(
    AuthUserResponse User,
    string AccessToken,
    DateTimeOffset ExpiresAt
);

public sealed record ForgotPasswordRequest(
    string Email);

public sealed record ResetPasswordRequest(
    string Email,
    string Token,
    string NewPassword);
