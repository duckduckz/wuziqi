namespace CloudBoardArena.Api.Contracts.Players;

public sealed record UpdatePlayerProfileRequest(
    string? DisplayName,
    string? Bio,
    string? AvatarUrl);
