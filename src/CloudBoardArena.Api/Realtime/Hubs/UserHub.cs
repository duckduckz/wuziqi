namespace CloudBoardArena.Api.Realtime.Hubs;

[Authorize(Roles = "Player,Admin")]
public sealed class UserHub : RealtimeHubBase
{
    public UserHub(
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
    }

    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();

        // user ID comes from the JWT. there is no client controlled JoinUser.
        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            RealtimeGroups.User(CurrentUserId));
    }
}