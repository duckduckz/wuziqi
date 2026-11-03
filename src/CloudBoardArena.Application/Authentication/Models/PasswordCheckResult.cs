namespace CloudBoardArena.Application.Authentication.Models;

public sealed record PasswordCheckResult(
    bool Succeeded,
    bool IsLockedOut);
