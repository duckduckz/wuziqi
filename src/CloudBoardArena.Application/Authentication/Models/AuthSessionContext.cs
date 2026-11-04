namespace CloudBoardArena.Application.Authentication.Models;

public sealed record AuthSessionContext(
    string DeviceInfo,
    string IpAddress
);
