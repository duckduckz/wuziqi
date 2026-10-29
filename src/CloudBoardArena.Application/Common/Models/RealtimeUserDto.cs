namespace CloudBoardArena.Application.Common.Models;

public sealed record RealtimeUserDto(
    Guid UserId,
    string Username,
    string DisplayName,
    string AvatarUrl);
