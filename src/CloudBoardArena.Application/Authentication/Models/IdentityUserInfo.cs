namespace CloudBoardArena.Application.Authentication.Models;

public sealed record IdentityUserInfo(
    Guid UserId,
    string UserName,
    string Email)
{
    public string SessionVersion { get; init; } = string.Empty;

    public bool IsDeleted { get; init; }
}