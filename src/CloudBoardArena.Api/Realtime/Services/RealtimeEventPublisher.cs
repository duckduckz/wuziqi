namespace CloudBoardArena.Api.Realtime.Services;

public sealed class RealtimeEventPublisher
{
    private readonly IRealtimeNotifier _notifier;
    private readonly IIdentityService _identity;
    private readonly IPlayerRepository _players;
    private readonly IRoomRepository _rooms;
    private readonly IGameRepository _games;
    private readonly IMessagingRepository _messages;
    private readonly INotificationRepository _notifications;
    private readonly ISocialRepository _social;
    private readonly IGameInviteRepository _invites;
    private readonly IRoomService _roomService;
    private readonly ConnectionRegistry _registry;
    private readonly TimeProvider _clock;
    private readonly ILogger<RealtimeEventPublisher> _logger;

    public RealtimeEventPublisher(
        IRealtimeNotifier notifier,
        IIdentityService identity,
        IPlayerRepository players,
        IRoomRepository rooms,
        IGameRepository games,
        IMessagingRepository messages,
        INotificationRepository notifications,
        ISocialRepository social,
        IGameInviteRepository invites,
        IRoomService roomService,
        ConnectionRegistry registry,
        TimeProvider clock,
        ILogger<RealtimeEventPublisher> logger)
    {
        _notifier = notifier;
        _identity = identity;
        _players = players;
        _rooms = rooms;
        _games = games;
        _messages = messages;
        _notifications = notifications;
        _social = social;
        _invites = invites;
        _roomService = roomService;
        _registry = registry;
        _clock = clock;
        _logger = logger;
    }

    // USER DTO
    private async Task<RealtimeUserDto> UserAsync(Guid userId)
    {
        var user = await _identity.FindByIdAsync(userId)
            ?? throw new InvalidOperationException(
                "Realtime event references a missing user.");

        var profile = await _players.GetProfileAsync(userId);

        return new RealtimeUserDto(
            userId,
            user.UserName,
            profile?.DisplayName ?? user.UserName,
            profile?.AvatarUrl ?? string.Empty);
    }

   
    // ROOM EVENTS
    
    public async Task RoomCreatedAsync(RoomDetailsResult room)
    {
        await _notifier.RoomCreatedAsync(
            new RoomCreatedEventDto(
                room.Id,
                room.Name,
                await UserAsync(room.HostUserId),
                room.Status,
                room.Visibility,
                room.PlayerCount,
                room.MaxPlayers,
                0,
                room.CreatedAt));
    }

    // notify when a guest enters a waiting room
    public async Task RoomJoinedAsync(
        RoomDetailsResult room,
        Guid joiningUserId)
    {
        var member = room.Players.Single(
            player => player.UserId == joiningUserId);

        await _notifier.PlayerJoinedAsync(
            new PlayerJoinedEventDto(
                room.Id,
                await UserAsync(joiningUserId),
                member.JoinedAt));

        await RoomUpdatedAsync(room);


    }

    // notify when the host starts the match
    public async Task RoomStartedAsync(
        RoomDetailsResult room)
    {
        if (room.Status != RoomStatus.Playing
            || room.GameId is not Guid gameId)
        {
            throw new InvalidOperationException(
                "The room does not have a started game.");
        }

        var game = await _games.GetByIdAsync(gameId);

        if (game is null)
        {
            throw new InvalidOperationException(
                "The started game was not found.");
        }

        if (!game.CurrentTurnUserId.HasValue)
        {
            throw new InvalidOperationException(
                "The started game has no current player.");
        }

        // update the lobby room list and waiting room
        await RoomUpdatedAsync(room);

        // tell both players to open the game page
        await _notifier.GameStartedAsync(
            new GameStartedEventDto(
                game.Id,
                room.Id,
                await UserAsync(game.BlackPlayerId),
                await UserAsync(game.WhitePlayerId),
                game.CurrentTurnUserId.Value,
                game.StartedAt));
    }

    
    public async Task RoomLeftAsync(
        RoomDetailsResult before,
        RoomDetailsResult after,
        Guid leavingUserId)
    {
        await _notifier.PlayerLeftAsync(
            new PlayerLeftEventDto(
                after.Id,
                leavingUserId,
                before.Status == RoomStatus.Playing
                    ? PlayerLeaveReason.Resigned
                    : PlayerLeaveReason.Left,
                _clock.GetUtcNow()));

        if (after.Status == RoomStatus.Closed)
        {
            await _notifier.RoomClosedAsync(
                new RoomClosedEventDto(
                    after.Id,
                    after.ClosedAt!.Value));
        }
        else
        {
            await RoomUpdatedAsync(after);
        }
    }


    public Task RoomUpdatedAsync(RoomDetailsResult room)
    {
        var spectatorCount =
            room.Status == RoomStatus.Playing &&
            room.GameId.HasValue
                ? _registry.CountSpectators(room.GameId.Value)
                : 0;

        return _notifier.RoomUpdatedAsync(
            new RoomUpdatedEventDto(
                room.Id,
                room.Status,
                room.PlayerCount,
                spectatorCount,
                room.Visibility == RoomVisibility.Public ? room.GameId : null,
                room.HostUserId,
                _clock.GetUtcNow()));
    }



    // MESSAGING
    public async Task LobbyMessageAsync(
        LobbyMessageReadModel message)
    {
        await _notifier.LobbyMessageReceivedAsync(
            new LobbyMessageReceivedEventDto(
                message.Id,
                await UserAsync(message.SenderUserId),
                message.Content,
                message.CreatedAt));
    }

    public async Task GameMessageAsync(
        GameMessageReadModel message)
    {
        await _notifier.GameMessageReceivedAsync(
            new GameMessageReceivedEventDto(
                message.Id,
                message.GameId,
                await UserAsync(message.SenderUserId),
                message.Content,
                message.CreatedAt));
    }

    public async Task PrivateMessageAsync(
        PrivateMessageReadModel message)
    {
        var conversation =
            await _messages.GetConversationAsync(
                message.ConversationId)
            ?? throw new InvalidOperationException(
                "Conversation was not found.");

        var recipientId =
            conversation.GetOtherUserId(
                message.SenderUserId);

        await _notifier.PrivateMessageReceivedAsync(
            recipientId,
            new PrivateMessageReceivedEventDto(
                message.ConversationId,
                new PrivateMessageEventItemDto(
                    message.Id,
                    message.SenderUserId,
                    message.Content,
                    message.CreatedAt)));

        await NotificationForRelatedAsync(
            recipientId,
            NotificationType.PrivateMessageReceived,
            message.ConversationId);

        await UnreadCountsChangedAsync(recipientId);
    }

    public async Task RoomMessageAsync(
        RoomMessageReadModel message)
    {
        await _notifier.RoomMessageReceivedAsync(
            new RoomMessageReceivedEventDto(
                message.Id,
                message.RoomId,
                await UserAsync(message.SenderUserId),
                message.Content,
                message.CreatedAt));
    }


    // SOCIAL

    public async Task FriendRequestSentAsync(
        FriendRequestResult request)
    {
        await _notifier.FriendRequestReceivedAsync(
            request.ReceiverUserId,
            new FriendRequestReceivedEventDto(
                request.RequestId,
                await UserAsync(request.SenderUserId),
                request.CreatedAt));

        await NotificationForRelatedAsync(
            request.ReceiverUserId,
            NotificationType.FriendRequestReceived,
            request.RequestId);

        await UnreadCountsChangedAsync(
            request.ReceiverUserId);
    }

    public async Task FriendRequestAcceptedAsync(
        FriendRequestResult request)
    {
        await _notifier.FriendRequestAcceptedAsync(
            request.SenderUserId,
            new FriendRequestAcceptedEventDto(
                request.RequestId,
                await UserAsync(request.ReceiverUserId),
                request.RespondedAt!.Value));

        await FriendsChangedAsync(
            request.SenderUserId,
            request.ReceiverUserId);

        await NotificationForRelatedAsync(
            request.SenderUserId,
            NotificationType.FriendRequestAccepted,
            request.RequestId);

        await UnreadCountsChangedAsync(
            request.SenderUserId);

        await UnreadCountsChangedAsync(
            request.ReceiverUserId);
    }

    public async Task FriendsChangedAsync(
        Guid firstUserId,
        Guid secondUserId)
    {
        var now = _clock.GetUtcNow();

        await _notifier.FriendListUpdatedAsync(
            firstUserId,
            new FriendListUpdatedEventDto(
                secondUserId, now));

        await _notifier.FriendListUpdatedAsync(
            secondUserId,
            new FriendListUpdatedEventDto(
                firstUserId, now));
    }


    // GAME INVITATIONS

    public async Task InviteSentAsync(GameInviteResult invite)
    {
        await _notifier.GameInviteReceivedAsync(
            invite.InviteeUserId,
            new GameInviteReceivedEventDto(
                invite.Id,
                await UserAsync(invite.InviterUserId),
                invite.RoomId,
                invite.CreatedAt,
                invite.ExpiresAt!.Value));

        await NotificationForRelatedAsync(
            invite.InviteeUserId,
            NotificationType.GameInviteReceived,
            invite.Id);

        await UnreadCountsChangedAsync(
            invite.InviteeUserId);
    }

    public async Task InviteAcceptedAsync(
        AcceptedInviteResult result)
    {
        var invite = await _invites.GetByIdAsync(
            result.InviteId)
            ?? throw new InvalidOperationException(
                "Accepted invitation was not found.");

        await _notifier.GameInviteAcceptedAsync(
            invite.InviterUserId,
            new GameInviteAcceptedEventDto(
                invite.Id,
                invite.RoomId,
                await UserAsync(invite.InviteeUserId),
                invite.RespondedAt!.Value));

        await NotificationForRelatedAsync(
            invite.InviterUserId,
            NotificationType.GameInviteAccepted,
            invite.Id);

        await UnreadCountsChangedAsync(
            invite.InviterUserId);

        var room = await _roomService.GetRoomAsync(
            result.RoomId);

        await RoomJoinedAsync(
            room,
            invite.InviteeUserId);
    }

    // NOTIFICATIONS / UNREAD COUNTS

    public async Task NotificationForRelatedAsync(
        Guid userId,
        NotificationType type,
        Guid relatedId)
    {
        var notification =
            await _notifications.GetLatestByRelatedAsync(
                userId,
                type,
                relatedId);

        if (notification is null)
        {
            return;
        }

        await _notifier.NotificationReceivedAsync(
            userId,
            new NotificationReceivedEventDto(
                notification.Id,
                notification.Type,
                notification.Title,
                notification.Message,
                notification.RelatedEntityId,
                notification.CreatedAt,
                notification.IsRead));
    }

    public async Task UnreadCountsChangedAsync(Guid userId)
    {
        var received =
            await _social.GetReceivedRequestsAsync(userId);

        var friendRequests = received.Count(
            x => x.Status == FriendRequestStatus.Pending);

        var messages =
            await _messages.GetUnreadPrivateMessageCountAsync(
                userId);

        var notifications =
            await _notifications.GetUnreadCountAsync(
                userId);

        await _notifier.UnreadCountsChangedAsync(
            userId,
            new UnreadCountsChangedEventDto(
                friendRequests,
                messages,
                notifications));
    }

    public async Task TryPublishAsync(
        Func<Task> publish,
        string operationName)
    {
        try
        {
            await publish();
        }
        catch (Exception exception)
        {
            _logger.LogWarning(
                exception,
                "Post-commit realtime publication failed: {Operation}",
                operationName);
        }
    }
}