namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/rooms")]
public sealed class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;
    private readonly RealtimeEventPublisher _events;
    private readonly ICurrentUser _currentUser;


    public RoomsController(
        IRoomService roomService,
        RealtimeEventPublisher events,
        ICurrentUser currentUser)
    {
        _roomService = roomService;
        _events = events;
        _currentUser = currentUser;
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
    [ProducesResponseType(
        StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(
        StatusCodes.Status403Forbidden)]
    [ProducesResponseType(
        StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomDetailsResult>>
        GetRoom(
            Guid roomId,
            CancellationToken cancellationToken)
    {
        var result =
            await _roomService.GetRoomForViewerAsync(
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

            await _events.TryPublishAsync(
                () => _events.RoomCreatedAsync(result),
                "RoomCreated");

        return CreatedAtAction(
            nameof(GetRoom),
            new { roomId = result.Id },
            result);
    }


    // POST /api/rooms/{roomId}/join

    [Authorize(Roles = "Player,Admin,Guest")]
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

            await _events.TryPublishAsync(
                () => _events.RoomJoinedAsync(
                    result,
                    _currentUser.UserId),
                "RoomJoined");

        return Ok(result);
    }

    // POST /api/rooms/{roomId}/start

    [Authorize(Roles = "Player,Admin,Guest")]
    [HttpPost("{roomId:guid}/start")]
    [ProducesResponseType(
        typeof(RoomDetailsResult),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<RoomDetailsResult>> StartGame(
        Guid roomId,
        CancellationToken cancellationToken)
    {
        // start the game in one database transaction
        var result = await _roomService.StartGameAsync(
            roomId,
            cancellationToken);

        // notify connected players after commit
        await _events.TryPublishAsync(
            () => _events.RoomStartedAsync(result),
            "GameStarted");

        return Ok(result);
    }


    // POST /api/rooms/{roomId}/leave
    [Authorize(Roles = "Player,Admin,Guest")]
    [HttpPost("{roomId:guid}/leave")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> LeaveRoom(
        Guid roomId,
        CancellationToken cancellationToken)
    {
        var before = await _roomService.GetRoomAsync(
            roomId, cancellationToken);

        await _roomService.LeaveRoomAsync(
            roomId, cancellationToken);

        // The database commit has completed.
        await _events.TryPublishAsync(
            async () =>
            {
                var after = await _roomService.GetRoomAsync(
                    roomId);

                await _events.RoomLeftAsync(
                    before,
                    after,
                    _currentUser.UserId);
            },
            "RoomLeft");

        return NoContent();
    }

    // PUT /api/rooms/{roomId}/settings
    [Authorize]
    [HttpPut("{roomId:guid}/settings")]
    [ProducesResponseType(
        typeof(RoomDetailsResult),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<RoomDetailsResult>>
        UpdateSettings(
            Guid roomId,
            [FromBody] UpdateRoomSettingsRequest request,
            CancellationToken ct)
    {
        var result = await _roomService.UpdateRoomSettingsAsync(
            roomId,
            new UpdateRoomSettingsCommand(
                request.Name,
                request.Visibility,
                request.AllowSpectators,
                request.Password),
            ct);

        await _events.TryPublishAsync(
            () => _events.RoomUpdatedAsync(result),
            "RoomUpdated");

        return Ok(result);
    }
}
