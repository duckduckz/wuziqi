namespace CloudBoardArena.Application.Messaging.Services;

public sealed class MessagingService : IMessagingService
{
    private readonly IMessagingRepository _messages;
    private readonly IGameRepository _games;
    private readonly IRoomRepository _rooms;
    private readonly ISocialRepository _social;
    private readonly INotificationRepository _notifications;
    private readonly IIdentityService _identity;
    private readonly IPlayerRepository _players;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;
    private readonly IGameSpectatorReader _spectatorReader;

    public MessagingService(
        IMessagingRepository messages,
        IGameRepository games,
        IRoomRepository rooms,
        ISocialRepository social,
        INotificationRepository notifications,
        IIdentityService identity,
        IPlayerRepository players,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider clock,
        IGameSpectatorReader spectatorReader)
    {
        _messages = messages;
        _games = games;
        _rooms = rooms;
        _social = social;
        _notifications = notifications;
        _identity = identity;
        _players = players;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _spectatorReader = spectatorReader;
    }

    // 1. LOBBY HISTORY
    public Task<IReadOnlyList<LobbyMessageReadModel>>
        GetLobbyMessagesAsync(
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default)
    {
        ValidateTake(take);

        return _messages.GetLobbyMessagesAsync(
            before, take, ct);
    }

    // 2. SEND LOBBY MESSAGE
    public async Task<LobbyMessageReadModel>
        SendLobbyMessageAsync(
            string content,
            CancellationToken ct = default)
    {
        var senderId = GetCurrentUserId();
        content = NormalizeContent(
            content, LobbyMessage.MaxContentLength);

        var message = new LobbyMessage(
            Guid.NewGuid(),
            senderId,
            content,
            _clock.GetUtcNow());

        await _messages.AddLobbyMessageAsync(message, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        var sender = await GetSenderAsync(senderId, ct);

        return new LobbyMessageReadModel(
            message.Id,
            senderId,
            sender.UserName,
            sender.DisplayName,
            message.Content,
            message.CreatedAt);
    }

    // read room chat history
    public async Task<IReadOnlyList<RoomMessageReadModel>>
        GetRoomMessagesAsync(
            Guid roomId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default)
    {
        var userId = GetCurrentUserId();

        ValidateTake(take);

        var room = await _rooms.GetByIdAsync(
            roomId,
            ct);

        if (room is null)
        {
            throw AppException.NotFound(
                ErrorCodes.RoomNotFound,
                "Room was not found.");
        }

        // room messages are private
        var isMember = await _rooms.IsUserInRoomAsync(
            roomId,
            userId,
            ct);

        if (!isMember)
        {
            throw AppException.Forbidden(
                ErrorCodes.NotInRoom,
                "Only current room players can read room chat.");
        }

        if (room.Status == RoomStatus.Closed)
        {
            throw AppException.Conflict(
                ErrorCodes.RoomNotJoinable,
                "This room has been closed.");
        }

        return await _messages.GetRoomMessagesAsync(
            roomId,
            before,
            take,
            ct);
    }

    // send a message while the room is waiting
    public async Task<RoomMessageReadModel>
        SendRoomMessageAsync(
            Guid roomId,
            string content,
            CancellationToken ct = default)
    {
        var senderId = GetCurrentUserId();

        // reuse existing content normalization
        content = NormalizeContent(
            content,
            RoomMessage.MaxContentLength);

        var message = await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                // use the same room lock as join, leave and start
                await _rooms.LockRoomAsync(
                    roomId,
                    token);

                var room = await _rooms.GetByIdAsync(
                    roomId,
                    token);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                var isMember = await _rooms.IsUserInRoomAsync(
                    roomId,
                    senderId,
                    token);

                if (!isMember)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotInRoom,
                        "You are not an active player in this room.");
                }

                // only waiting rooms accept room chat messages
                if (room.Status != RoomStatus.Waiting && room.Status != RoomStatus.Finished)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "Room chat is available only between matches.");
                }

                var entity = new RoomMessage(
                    Guid.NewGuid(),
                    roomId,
                    senderId,
                    content,
                    _clock.GetUtcNow());

                await _messages.AddRoomMessageAsync(
                    entity,
                    token);

                // save in the same transaction
                await _unitOfWork.SaveChangesAsync(token);

                return entity;
            },
            ct);

        var sender = await GetSenderAsync(
            senderId,
            ct);

        return new RoomMessageReadModel(
            message.Id,
            message.RoomId,
            message.SenderUserId,
            sender.UserName,
            sender.DisplayName,
            message.Content,
            message.CreatedAt);
    }

    // 3. GAME CHAT HISTORY
    public async Task<IReadOnlyList<GameMessageReadModel>>
        GetGameMessagesAsync(
            Guid gameId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default)
    {
        ValidateTake(take);

        await EnsureGameChatAccessAsync(
            gameId, requireActive: false, ct);

        return await _messages.GetGameMessagesAsync(
            gameId, before, take, ct);
    }

    // 4. SEND GAME MESSAGE
    public async Task<GameMessageReadModel>
        SendGameMessageAsync(
            Guid gameId,
            string content,
            CancellationToken ct = default)
    {
        var senderId = GetCurrentUserId();

        content = NormalizeContent(
            content, GameMessage.MaxContentLength);

        // serialize against game finish / room leave.
        var message = await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                var roomId = await _games.GetRoomIdAsync(
                    gameId, token);

                if (!roomId.HasValue)
                {
                    throw AppException.NotFound(
                        ErrorCodes.GameNotFound,
                        "Game was not found.");
                }

                await _rooms.LockRoomAsync(
                    roomId.Value, token);

                await EnsureGameChatAccessAsync(
                    gameId, requireActive: true, token);

                var entity = new GameMessage(
                    Guid.NewGuid(),
                    senderId,
                    gameId,
                    content,
                    _clock.GetUtcNow());

                await _messages.AddGameMessageAsync(
                    entity, token);

                await _unitOfWork.SaveChangesAsync(token);

                return entity;
            }, ct);

        var sender = await GetSenderAsync(senderId, ct);

        return new GameMessageReadModel(
            message.Id,
            gameId,
            senderId,
            sender.UserName,
            sender.DisplayName,
            message.Content,
            message.CreatedAt);
    }

    // 5. FIND OR CREATE PRIVATE CONVERSATION
    public async Task<Guid> GetOrCreateConversationAsync(
        Guid otherUserId,
        CancellationToken ct = default)
    {
        var userId = GetCurrentUserId();

        if (otherUserId == Guid.Empty)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "User was not found.");
        }

        if (userId == otherUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "You cannot message yourself.");
        }

        if (await _identity.FindByIdAsync(
                otherUserId, ct) is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "User was not found.");
        }


        var otherUserRoles =
            await _identity.GetRolesAsync(
                otherUserId,
                ct);

        if (!otherUserRoles.Contains(AppRoles.Player) &&
            !otherUserRoles.Contains(AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Guest players cannot receive private messages.");
        }


        return await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                // same pair lock is used for social blocking.
                await _social.LockPairAsync(
                    userId, otherUserId, token);

                await EnsureNotBlockedAsync(
                    userId, otherUserId, token);

                var existing =
                    await _messages.GetConversationByUsersAsync(
                        userId, otherUserId, token);

                if (existing is not null)
                {
                    return existing.Id;
                }

                var conversation = new Conversation(
                    Guid.NewGuid(),
                    userId,
                    otherUserId,
                    _clock.GetUtcNow());

                await _messages.AddConversationAsync(
                    conversation, token);

                await _unitOfWork.SaveChangesAsync(token);

                return conversation.Id;
            }, ct);
    }

    // 6. PRIVATE CONVERSATION LIST
    public async Task<PagedResult<ConversationReadModel>>
        GetConversationsAsync(
            PageRequest page,
            CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var userId = GetCurrentUserId();

        var total =
            await _messages.CountConversationsAsync(
                userId, ct);

        var items =
            await _messages.GetConversationsAsync(
                userId, page.Skip, page.Take, ct);

        return new PagedResult<ConversationReadModel>(
            items,
            page.Page,
            page.PageSize,
            total);
    }


    public async Task<ConversationReadModel>
        GetConversationDetailsAsync(
            Guid conversationId,
            CancellationToken ct = default)
    {
        var userId = GetCurrentUserId();

        // Reuse the existing membership validation.
        var conversation =
            await GetRequiredConversationAsync(
                conversationId,
                ct);

        var details =
            await _messages.GetConversationDetailsAsync(
                userId,
                conversationId,
                ct);

        if (details is null)
        {
            throw AppException.NotFound(
                ErrorCodes.ConversationNotFound,
                "Conversation was not found.");
        }

        var otherUserId =
            conversation.GetOtherUserId(userId);

        var isBlocked =
            await _social.IsBlockedAsync(
                userId,
                otherUserId,
                ct);

        return details with
        {
            IsBlocked = isBlocked
        };
    }



    public Task<int> GetUnreadCountAsync(
        CancellationToken ct = default)
    {
        var userId = GetCurrentUserId();

        return _messages.GetUnreadPrivateMessageCountAsync(
            userId,
            ct);
    }


    // 7. PRIVATE MESSAGE HISTORY
    public async Task<IReadOnlyList<PrivateMessageReadModel>>
        GetPrivateMessagesAsync(
            Guid conversationId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default)
    {
        ValidateTake(take);

        await GetRequiredConversationAsync(
            conversationId, ct);

        return await _messages.GetPrivateMessagesAsync(
            conversationId, before, take, ct);
    }

    // 8. SEND PRIVATE MESSAGE
    public async Task<PrivateMessageReadModel>
        SendPrivateMessageAsync(
            Guid conversationId,
            string content,
            CancellationToken ct = default)
    {
        var senderId = GetCurrentUserId();

        content = NormalizeContent(
            content, PrivateMessage.MaxContentLength);

        // find participants before locking.
        var initialConversation =
            await GetRequiredConversationAsync(
                conversationId, ct);

        var otherUserId =
            initialConversation.GetOtherUserId(senderId);


        var otherUserRoles =
            await _identity.GetRolesAsync(
                otherUserId,
                ct);

        if (!otherUserRoles.Contains(AppRoles.Player) &&
            !otherUserRoles.Contains(AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Guest players cannot receive private messages.");
        }


        var message = await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                await _social.LockPairAsync(
                    senderId, otherUserId, token);

                await EnsureNotBlockedAsync(
                    senderId, otherUserId, token);

                // reload tracked state after the pair lock.
                var conversation =
                    await GetRequiredConversationAsync(
                        conversationId, token);

                var now = _clock.GetUtcNow();

                var entity = new PrivateMessage(
                    Guid.NewGuid(),
                    senderId,
                    conversationId,
                    content,
                    now);

                conversation.UpdateLastMessageAt(now);

                await _messages.AddPrivateMessageAsync(
                    entity, token);

                var sender = await _identity.FindByIdAsync(
                    senderId, token);

                await _notifications.AddAsync(
                    new Notification(
                        Guid.NewGuid(),
                        otherUserId,
                        NotificationType.PrivateMessageReceived,
                        "New private message",
                        $"You received a message from {sender?.UserName}.",
                        conversationId,
                        now),
                    token);

                await _unitOfWork.SaveChangesAsync(token);

                return entity;
            }, ct);

        var senderDetails =
            await GetSenderAsync(senderId, ct);

        return new PrivateMessageReadModel(
            message.Id,
            message.ConversationId,
            message.SenderUserId,
            senderDetails.UserName,
            senderDetails.DisplayName,
            message.Content,
            message.CreatedAt,
            message.ReadAt);
    }

    // 9. MARK PRIVATE CONVERSATION READ
    public async Task<int> MarkConversationReadAsync(
        Guid conversationId,
        CancellationToken ct = default)
    {
        var userId = GetCurrentUserId();

        var initialConversation =
            await GetRequiredConversationAsync(conversationId, ct);

        var otherUserId =
            initialConversation.GetOtherUserId(userId);

        return await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                // here serialize read receipts with new messages between these same two users.
                await _social.LockPairAsync(
                    userId,
                    otherUserId,
                    token);

                await GetRequiredConversationAsync(
                    conversationId,
                    token);

                var now = _clock.GetUtcNow();

                var count =
                    await _messages.MarkConversationReadAsync(
                        conversationId,
                        userId,
                        now,
                        token);

                if (count > 0)
                {
                    await _unitOfWork.SaveChangesAsync(token);
                }

                return count;
            }, ct);
    }

    // HELPERS
    private Guid GetCurrentUserId()
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }

        return _currentUser.UserId;
    }

    private async Task<Conversation>
        GetRequiredConversationAsync(
            Guid conversationId,
            CancellationToken ct)
    {
        var conversation =
            await _messages.GetConversationAsync(
                conversationId, ct);

        if (conversation is null)
        {
            throw AppException.NotFound(
                ErrorCodes.ConversationNotFound,
                "Conversation was not found.");
        }

        if (!conversation.ContainsUser(GetCurrentUserId()))
        {
            throw AppException.Forbidden(
                ErrorCodes.NotConversationMember,
                "You are not a member of this conversation.");
        }

        return conversation;
    }

    private async Task EnsureNotBlockedAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken ct)
    {
        if (await _social.IsBlockedAsync(
                firstUserId, secondUserId, ct))
        {
            throw AppException.Forbidden(
                ErrorCodes.UserBlocked,
                "A block prevents this private message.");
        }
    }

    private async Task EnsureGameChatAccessAsync(
        Guid gameId,
        bool requireActive,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        var game = await _games.GetForMoveAsync(
            gameId, ct);

        if (game is null)
        {
            throw AppException.NotFound(
                ErrorCodes.GameNotFound,
                "Game was not found.");
        }

        var room = await _rooms.GetByIdAsync(
            game.RoomId, ct);

        if (room is null)
        {
            throw new InvalidOperationException(
                "Game room is missing.");
        }

        var isPlayer = game.IsPlayer(userId);

        var canSpectate =
            room.Visibility == RoomVisibility.Public
            && room.AllowSpectators
            && _spectatorReader.IsSpectating(
                userId,
                gameId);

        if (!isPlayer && !canSpectate)
        {
            throw AppException.Forbidden(
                ErrorCodes.NotAllowedToSpectate,
                "Join the game as a spectator before accessing its chat.");
        }

        if (requireActive
            && (game.Status != GameStatus.Active
                || room.Status != RoomStatus.Playing))
        {
            throw AppException.Conflict(
                ErrorCodes.GameAlreadyFinished,
                "Game chat is no longer accepting messages.");
        }
    }


    private async Task<(string UserName, string DisplayName)>
        GetSenderAsync(Guid userId, CancellationToken ct)
    {
        var user = await _identity.FindByIdAsync(
            userId, ct)
            ?? throw new InvalidOperationException(
                "Message sender does not exist.");

        var profile = await _players.GetProfileAsync(
            userId, ct);

        var displayName =
            string.IsNullOrWhiteSpace(profile?.DisplayName)
                ? user.UserName
                : profile.DisplayName;

        return (
            user.UserName,
            displayName);
    }


    private static string NormalizeContent(
        string content, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(content)
            || content.Trim().Length > maxLength)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                $"Message must contain 1 to {maxLength} characters.");
        }

        return content.Trim();
    }

    private static void ValidateTake(int take)
    {
        if (take < 1 || take > 100)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidPagination,
                "Take must be between 1 and 100.");
        }
    }
}
