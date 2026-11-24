namespace CloudBoardArena.Api.Realtime.Hubs;

[Authorize(Roles = "Player,Admin")]
public sealed class PresenceHub : RealtimeHubBase
{
    private readonly ISocialRepository _friends;

    public PresenceHub(
        ConnectionRegistry registry,
        IRealtimeNotifier notifier,
        ISocialRepository social,
        IUserPresenceWriter presenceWriter,
        TimeProvider clock)
        : base(
            registry,
            notifier,
            social,
            presenceWriter,
            clock)
    {
        _friends = social;
    }

    public async Task<IReadOnlyDictionary<Guid, PresenceSnapshot>>
        GetFriendsPresence()
    {
        var friends = await _friends.GetFriendsAsync(
            CurrentUserId,
            Context.ConnectionAborted);

        return await Registry.GetStatusesAsync(
            friends.Select(x => x.UserId),
            Context.ConnectionAborted);
    }
}