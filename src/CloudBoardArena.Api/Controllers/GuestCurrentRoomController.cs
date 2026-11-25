namespace CloudBoardArena.Api.Controllers;

public sealed record GuestCurrentRoomResponse(
    Guid? RoomId,
    bool IsPlaying);

[ApiController]
[Route("api/rooms/current")]
[Authorize(Roles = AppRoles.Guest)]
public sealed class GuestCurrentRoomController
    : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUser _currentUser;

    public GuestCurrentRoomController(
        ApplicationDbContext db,
        ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<ActionResult<GuestCurrentRoomResponse>>
        GetCurrent(CancellationToken ct)
    {
        var userId = _currentUser.UserId;

        var current = await (
            from membership in _db.RoomPlayers.AsNoTracking()
            join room in _db.Rooms.AsNoTracking()
                on membership.RoomId equals room.Id
            where membership.UserId == userId
                  && membership.LeftAt == null
            select new GuestCurrentRoomResponse(
                room.Id,
                room.Status == RoomStatus.Playing)
        ).SingleOrDefaultAsync(ct);

        return Ok(
            current ?? new GuestCurrentRoomResponse(
                RoomId: null,
                IsPlaying: false));
    }
}
