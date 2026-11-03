namespace CloudBoardArena.Application.Authentication.Models;

public sealed record IdentityUserInfo(
    Guid UserId,
    string UserName,
    string Email
);
