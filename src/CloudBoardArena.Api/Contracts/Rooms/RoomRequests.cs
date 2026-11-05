namespace CloudBoardArena.Api.Contracts.Rooms;

public sealed class CreateRoomRequest
{
    public string Name { get; set; } = string.Empty;

    public RoomVisibility Visibility { get; set; } =
        RoomVisibility.Public;

    public bool AllowSpectators { get; set; } = true;

    public string? Password { get; set; }
}


public sealed class JoinRoomRequest
{
    public string? Password { get; set; }
}


public sealed class RoomListQuery : PageQuery
{
    public RoomStatus? Status { get; set; }

    public RoomVisibility? Visibility { get; set; }
}
