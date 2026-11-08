namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/social")]
public sealed class SocialController : ControllerBase
{
    private readonly ISocialService _socialService;
    private readonly RealtimeEventPublisher _events;
    private readonly ICurrentUser _currentUser;


    public SocialController(
        ISocialService socialService,
        RealtimeEventPublisher events,
        ICurrentUser currentUser)
    {
        _socialService = socialService;
        _events = events;
        _currentUser = currentUser;
    }


    // GET /api/social/friends
    [HttpGet("friends")]
    public async Task<ActionResult<IReadOnlyList<FriendReadModel>>>
        GetFriends(CancellationToken cancellationToken)
    {
        var result = await _socialService.GetFriendsAsync(
            cancellationToken);

        return Ok(result);
    }


    // GET /api/social/friend-requests/received
    [HttpGet("friend-requests/received")]
    public async Task<
        ActionResult<IReadOnlyList<FriendRequestReadModel>>>
        GetReceivedRequests(
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.GetReceivedRequestsAsync(
                cancellationToken);

        return Ok(result);
    }


    // GET /api/social/friend-requests/sent
    [HttpGet("friend-requests/sent")]
    public async Task<
        ActionResult<IReadOnlyList<FriendRequestReadModel>>>
        GetSentRequests(
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.GetSentRequestsAsync(
                cancellationToken);

        return Ok(result);
    }


    // POST /api/social/friend-requests
    [HttpPost("friend-requests")]
    [EnableRateLimiting(RateLimitPolicies.Social)]
    public async Task<ActionResult<FriendRequestResult>>
        SendRequest(
            [FromBody] SendFriendRequestRequest request,
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.SendRequestAsync(
                request.ReceiverUserId,
                cancellationToken);

        await _events.TryPublishAsync(
            () => _events.FriendRequestSentAsync(result),
            "FriendRequestReceived");

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }


    // POST /api/social/friend-requests/{requestId}/accept
    [HttpPost("friend-requests/{requestId:guid}/accept")]
    public async Task<ActionResult<FriendRequestResult>>
        AcceptRequest(
            Guid requestId,
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.AcceptRequestAsync(
                requestId,
                cancellationToken);

        await _events.TryPublishAsync(
            () => _events.FriendRequestAcceptedAsync(result),
            "FriendRequestAccepted");

        return Ok(result);
    }


    // POST /api/social/friend-requests/{requestId}/decline
    [HttpPost("friend-requests/{requestId:guid}/decline")]
    public async Task<ActionResult<FriendRequestResult>>
        DeclineRequest(
            Guid requestId,
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.DeclineRequestAsync(
                requestId,
                cancellationToken);

        await _events.TryPublishAsync(
        () => _events.UnreadCountsChangedAsync(
            result.ReceiverUserId),
        "UnreadCountsChanged");

        return Ok(result);
    }


    // POST /api/social/friend-requests/{requestId}/cancel
    [HttpPost("friend-requests/{requestId:guid}/cancel")]
    public async Task<ActionResult<FriendRequestResult>>
        CancelRequest(
            Guid requestId,
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.CancelRequestAsync(
                requestId,
                cancellationToken);

        await _events.TryPublishAsync(
            () => _events.UnreadCountsChangedAsync(
                result.ReceiverUserId),
            "UnreadCountsChanged");

        return Ok(result);
    }


    // DELETE /api/social/friends/{userId}
    [HttpDelete("friends/{userId:guid}")]
    public async Task<IActionResult> RemoveFriend(
        Guid userId,
        CancellationToken cancellationToken)
    {
        await _socialService.RemoveFriendAsync(
            userId,
            cancellationToken);

        await _events.TryPublishAsync(
        () => _events.FriendsChangedAsync(
            _currentUser.UserId,
            userId),
        "FriendListUpdated");

        return NoContent();
    }


    // GET /api/social/blocks
    [HttpGet("blocks")]
    public async Task<
        ActionResult<IReadOnlyList<BlockedUserReadModel>>>
        GetBlockedUsers(
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.GetBlockedUsersAsync(
                cancellationToken);

        return Ok(result);
    }


    // POST /api/social/blocks
    [HttpPost("blocks")]
    public async Task<ActionResult<BlockUserResult>>
        BlockUser(
            [FromBody] BlockUserRequest request,
            CancellationToken cancellationToken)
    {
        var result =
            await _socialService.BlockUserAsync(
                request.BlockedUserId,
                cancellationToken);

        await _events.TryPublishAsync(
        () => _events.FriendsChangedAsync(
            _currentUser.UserId,
            request.BlockedUserId),
        "FriendListUpdated");

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }


    // DELETE /api/social/blocks/{userId}
    [HttpDelete("blocks/{userId:guid}")]
    public async Task<IActionResult> UnblockUser(
        Guid userId,
        CancellationToken cancellationToken)
    {
        await _socialService.UnblockUserAsync(
            userId,
            cancellationToken);

        await _events.TryPublishAsync(
        () => _events.FriendsChangedAsync(
            _currentUser.UserId,
            userId),
        "FriendListUpdated");

        return NoContent();
    }
}
