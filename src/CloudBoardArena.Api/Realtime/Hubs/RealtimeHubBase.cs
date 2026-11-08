namespace CloudBoardArena.Api.Realtime.Hubs;

[Authorize]
public abstract class RealtimeHubBase : Hub
{
    protected readonly ConnectionRegistry Registry;
    protected readonly IRealtimeNotifier Notifier;
    protected readonly TimeProvider Clock;

    private readonly ISocialRepository _social;
    private readonly IUserPresenceWriter _presenceWriter;

    protected RealtimeHubBase(
        ConnectionRegistry registry,
        IRealtimeNotifier notifier,
        ISocialRepository social,
        IUserPresenceWriter presenceWriter,
        TimeProvider clock)
    {
        Registry = registry;
        Notifier = notifier;
        _social = social;
        _presenceWriter = presenceWriter;
        Clock = clock;
    }

    protected Guid CurrentUserId
    {
        get
        {
            var claim =
                Context.User?.FindFirstValue("sub");

            if (!Guid.TryParse(claim, out var userId))
            {
                throw new HubException(
                    "Authentication is required.");
            }

            return userId;
        }
    }

    public override async Task OnConnectedAsync()
    {
        var snapshot = Registry.Connect(
            Context.ConnectionId,
            CurrentUserId);

        await BroadcastPresenceAsync(snapshot);

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(
        Exception? exception)
    {
        var exit = Registry.Disconnect(
            Context.ConnectionId);

        if (exit is not null)
        {
            if (exit.IsFullyOffline)
            {
                try
                {
                    await _presenceWriter.SetLastSeenAsync(
                        exit.Connection.UserId,
                        Clock.GetUtcNow(),
                        CancellationToken.None);
                }
                catch (Exception ex)
                {
                    // presence persistence failure should not stop signalR disconnection cleanup.
                    Console.Error.WriteLine(ex);
                }
            }

            await BroadcastPresenceAsync(
                exit.NewPresence);
        }

        await base.OnDisconnectedAsync(exception);
    }

    protected async Task UpdatePresenceAsync(
        PresenceStatus status,
        Guid? gameId = null,
        bool isSpectator = false,
        Guid? roomId = null)
    {
        var snapshot = Registry.SetLocation(
            Context.ConnectionId,
            status,
            gameId,
            isSpectator,
            roomId);

        await BroadcastPresenceAsync(snapshot);
    }

    private async Task BroadcastPresenceAsync(
        PresenceSnapshot snapshot)
    {
        try
        {
            var friends = await _social.GetFriendsAsync(
                snapshot.UserId,
                CancellationToken.None);

            await Notifier.PresenceChangedAsync(
                friends.Select(x => x.UserId).ToArray(),
                new PresenceChangedEventDto(
                    snapshot.UserId,
                    snapshot.Status,
                    snapshot.LastSeenAt,
                    Clock.GetUtcNow()),
                CancellationToken.None);
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(ex);
        }
    }

    protected void RequireHubCallBudget()
    {
        RequireHubCallBudget();
        if (!Registry.TryConsumeHubCall(
            Context.ConnectionId))
        {
            throw new HubException(
                "Too many realtime subscription calls. "
                + "Please retry shortly.");
        }
    }
}