namespace CloudBoardArena.Api.Contracts.Rooms;

public sealed class UpdateRoomSettingsRequest
{
    public string Name { get; set; } = string.Empty;

    public RoomVisibility Visibility { get; set; }
        = RoomVisibility.Public;

    public bool AllowSpectators { get; set; } = true;

    public string? Password { get; set; }
}