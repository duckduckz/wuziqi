namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api")]
public sealed class MessagingController : ControllerBase
{
    private readonly IMessagingService _service;
    private readonly RealtimeEventPublisher _events;
    private readonly ICurrentUser _currentUser;

    public MessagingController(
        IMessagingService service,
        RealtimeEventPublisher events,
        ICurrentUser currentUser)
    {
        _service = service;
        _events = events;
        _currentUser = currentUser;
    }

    // LOBBY CHAT
    [AllowAnonymous]
    [HttpGet("messages/lobby")]
    public async Task<ActionResult<IReadOnlyList<LobbyMessageReadModel>>>
        GetLobby(
            [FromQuery] MessageHistoryQuery query,
            CancellationToken ct)
    {
        return Ok(await _service.GetLobbyMessagesAsync(
            query.Before, query.Take, ct));
    }

    [HttpPost("messages/lobby")]
    [Microsoft.AspNetCore.RateLimiting.EnableRateLimiting(RateLimitPolicies.Chat)]
    public async Task<ActionResult<LobbyMessageReadModel>>
        SendLobby(
            [FromBody] SendLobbyMessageRequest request,
            CancellationToken ct)
    {
        var result = await _service.SendLobbyMessageAsync(
            request.Content, ct);

        await _events.TryPublishAsync(
            () => _events.LobbyMessageAsync(result),
            "LobbyMessageReceived");

        return StatusCode(201, result);
    }

    // GAME CHAT

    [HttpGet("games/{gameId:guid}/chat")]
    public async Task<ActionResult<IReadOnlyList<GameMessageReadModel>>>
        GetGameChat(
            Guid gameId,
            [FromQuery] MessageHistoryQuery query,
            CancellationToken ct)
    {
        return Ok(await _service.GetGameMessagesAsync(
            gameId, query.Before, query.Take, ct));
    }

    [HttpPost("games/{gameId:guid}/chat")]
    [EnableRateLimiting(RateLimitPolicies.Chat)]
    public async Task<ActionResult<GameMessageReadModel>>
        SendGameChat(
            Guid gameId,
            [FromBody] SendGameMessageRequest request,
            CancellationToken ct)
    {
        var result = await _service.SendGameMessageAsync(
            gameId, request.Content, ct);

        await _events.TryPublishAsync(
            () => _events.GameMessageAsync(result),
            "GameMessageReceived");

        return StatusCode(201, result);
    }

    // PRIVATE CONVERSATIONS

    [HttpPost("conversations")]
    public async Task<IActionResult> CreateConversation(
        [FromBody] CreateConversationRequest request,
        CancellationToken ct)
    {
        var id = await _service.GetOrCreateConversationAsync(
            request.OtherUserId, ct);

        return Ok(new { conversationId = id });
    }

    [HttpGet("conversations")]
    public async Task<ActionResult<PagedResult<ConversationReadModel>>>
        GetConversations(
            [FromQuery] PageQuery query,
            CancellationToken ct)
    {
        return Ok(await _service.GetConversationsAsync(
            query.ToPageRequest(), ct));
    }


    [HttpGet("conversations/{conversationId:guid}")]
    [ProducesResponseType(
        typeof(ConversationReadModel),
        StatusCodes.Status200OK)]
    [ProducesResponseType(
        StatusCodes.Status403Forbidden)]
    [ProducesResponseType(
        StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ConversationReadModel>>
        GetConversationDetails(
            Guid conversationId,
            CancellationToken ct)
    {
        var result =
            await _service.GetConversationDetailsAsync(
                conversationId,
                ct);

        return Ok(result);
    }


    [HttpGet("conversations/unread-count")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetUnreadCount(
        CancellationToken ct
    )
    {
        var count = await _service.GetUnreadCountAsync(ct);

        return Ok(new
        {
            unreadCount = count
        });
    }

    [HttpGet("conversations/{conversationId:guid}/messages")]
    public async Task<ActionResult<IReadOnlyList<PrivateMessageReadModel>>>
        GetPrivateMessages(
            Guid conversationId,
            [FromQuery] MessageHistoryQuery query,
            CancellationToken ct)
    {
        return Ok(await _service.GetPrivateMessagesAsync(
            conversationId,
            query.Before,
            query.Take,
            ct));
    }


    [HttpPost("conversations/{conversationId:guid}/messages")]
    [EnableRateLimiting(RateLimitPolicies.DirectMessage)]
    public async Task<ActionResult<PrivateMessageReadModel>>
        SendPrivateMessage(

                Guid conversationId,
            [FromBody] SendPrivateMessageRequest request,
            CancellationToken ct)
    {
        var result = await _service.SendPrivateMessageAsync(
            conversationId, request.Content, ct);

        await _events.TryPublishAsync(
            () => _events.PrivateMessageAsync(result),
            "PrivateMessageReceived");

        return StatusCode(201, result);
    }

    [HttpPost("conversations/{conversationId:guid}/read")]
    public async Task<IActionResult> MarkRead(
        Guid conversationId,
        CancellationToken ct)
    {
        var count = await _service.MarkConversationReadAsync(
            conversationId, ct);

        await _events.TryPublishAsync(
            () => _events.UnreadCountsChangedAsync(
                _currentUser.UserId),
            "UnreadCountsChanged");

        return Ok(new { markedRead = count });
    }
}
