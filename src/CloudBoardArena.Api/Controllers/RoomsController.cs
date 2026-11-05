namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/rooms")]
public sealed class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;


    public RoomsController(
        IRoomService roomService)
    {
        _roomService = roomService;
    }


    // GET /api/rooms
    [AllowAnonymous]
    [HttpGet]
    [ProducesResponseType(
        typeof(PagedResult<RoomListItemReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<RoomListItemReadModel>>>
        GetRooms(
            [FromQuery] RoomListQuery query,
            CancellationToken cancellationToken)
    {
        var result =
            await _roomService.GetRoomsAsync(
                query.Status,
                query.Visibility,
                query.ToPageRequest(),
                cancellationToken);

        return Ok(result);
    }


    // GET /api/rooms/{roomId}
    [AllowAnonymous]
    [HttpGet("{roomId:guid}")]
    [ProducesResponseType(
        typeof(RoomDetailsResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<RoomDetailsResult>>
        GetRoom(
            Guid roomId,
            CancellationToken cancellationToken)
    {
        var result =
            await _roomService.GetRoomAsync(
                roomId,
                cancellationToken);

        return Ok(result);
    }


    // POST /api/rooms
    [Authorize]
    [HttpPost]
    [ProducesResponseType(
        typeof(RoomDetailsResult),
        StatusCodes.Status201Created)]
    public async Task<ActionResult<RoomDetailsResult>>
        CreateRoom(
            [FromBody] CreateRoomRequest request,
            CancellationToken cancellationToken)
    {
        var command = new CreateRoomCommand(
            request.Name,
            request.Visibility,
            request.AllowSpectators,
            request.Password);


        var result =
            await _roomService.CreateRoomAsync(
                command,
                cancellationToken);


        return CreatedAtAction(
            nameof(GetRoom),
            new { roomId = result.Id },
            result);
    }


    // POST /api/rooms/{roomId}/join
    [Authorize]
    [HttpPost("{roomId:guid}/join")]
    [ProducesResponseType(
        typeof(RoomDetailsResult),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<RoomDetailsResult>>
        JoinRoom(
            Guid roomId,
            [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)]
            JoinRoomRequest? request,
            CancellationToken cancellationToken)
    {
        var command = new JoinRoomCommand(
            request?.Password);


        var result =
            await _roomService.JoinRoomAsync(
                roomId,
                command,
                cancellationToken);

        return Ok(result);
    }


    // POST /api/rooms/{roomId}/leave
    [Authorize]
    [HttpPost("{roomId:guid}/leave")]
    [ProducesResponseType(
        StatusCodes.Status204NoContent)]
    public async Task<IActionResult> LeaveRoom(
        Guid roomId,
        CancellationToken cancellationToken)
    {
        await _roomService.LeaveRoomAsync(
            roomId,
            cancellationToken);

        return NoContent();
    }
}
