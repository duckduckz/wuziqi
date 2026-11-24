namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class MessagingRepository : IMessagingRepository
{
    private readonly ApplicationDbContext _dbContext;

    public MessagingRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<IReadOnlyList<LobbyMessageReadModel>>
        GetLobbyMessagesAsync(
            DateTimeOffset? before,
            int take,
            CancellationToken cancellationToken = default)
    {
        var messages =
            _dbContext.LobbyMessages
                .AsNoTracking()
                .AsQueryable();

        if (before.HasValue)
        {
            messages = messages.Where(
                message =>
                    message.CreatedAt < before.Value);
        }

        var query =
            from message in messages

            join user in _dbContext.Users.AsNoTracking()
                on message.SenderUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on message.SenderUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby message.CreatedAt descending,
                message.Id descending


            select new LobbyMessageReadModel(
                message.Id,
                message.SenderUserId,

                user.UserName ?? "Anonymous",

                profile == null ||
                profile.DisplayName == null ||
                profile.DisplayName.Trim() == string.Empty
                    ? user.UserName ?? "Anonymous"
                    : profile.DisplayName,

                message.Content,
                message.CreatedAt);


        return await query
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    public async Task AddLobbyMessageAsync(
        LobbyMessage message,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.LobbyMessages.AddAsync(
            message,
            cancellationToken);
    }

    // read messages from a particular waiting room
    public async Task<IReadOnlyList<RoomMessageReadModel>>
        GetRoomMessagesAsync(
            Guid roomId,
            DateTimeOffset? before,
            int take,
            CancellationToken cancellationToken = default)
    {
        var messages = _dbContext.RoomMessages
            .AsNoTracking()
            .Where(message => message.RoomId == roomId);

        if (before.HasValue)
        {
            messages = messages.Where(
                message => message.CreatedAt < before.Value);
        }

        var query =
            from message in messages

            join user in _dbContext.Users.AsNoTracking()
                on message.SenderUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on message.SenderUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby message.CreatedAt descending,
                message.Id descending

            select new RoomMessageReadModel(
                message.Id,
                message.RoomId,
                message.SenderUserId,
                user.UserName ?? string.Empty,
                profile == null
                    ? user.UserName ?? string.Empty
                    : profile.DisplayName,
                message.Content,
                message.CreatedAt);

        return await query
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    // add a room messager
    public async Task AddRoomMessageAsync(
        RoomMessage message,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.RoomMessages.AddAsync(
            message,
            cancellationToken);
    }


    public async Task<Conversation?> GetConversationAsync(
        Guid conversationId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Conversations
            .SingleOrDefaultAsync(
                conversation =>
                    conversation.Id == conversationId,
                cancellationToken);
    }


    public async Task<Conversation?> GetConversationByUsersAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default)
    {
        var userAId =
            firstUserId.CompareTo(secondUserId) < 0
                ? firstUserId
                : secondUserId;

        var userBId =
            firstUserId.CompareTo(secondUserId) < 0
                ? secondUserId
                : firstUserId;

        return await _dbContext.Conversations
            .SingleOrDefaultAsync(
                conversation =>
                    conversation.UserAId == userAId
                    && conversation.UserBId == userBId,
                cancellationToken);
    }

    public async Task<long> CountConversationsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Conversations
            .AsNoTracking()
            .LongCountAsync(
                conversation =>
                    conversation.UserAId == userId
                    || conversation.UserBId == userId,
                cancellationToken);
    }




    public async Task<IReadOnlyList<ConversationReadModel>>
        GetConversationsAsync(
            Guid userId,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        return await BuildConversationQuery(userId)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }

    public async Task<ConversationReadModel?>
        GetConversationDetailsAsync(
            Guid userId,
            Guid conversationId,
            CancellationToken cancellationToken = default)
    {
        return await BuildConversationQuery(
                userId,
                conversationId)
            .SingleOrDefaultAsync(cancellationToken);
    }

    private IQueryable<ConversationReadModel>
        BuildConversationQuery(
            Guid userId,
            Guid? conversationId = null)
    {
        // Restrict conversations to the current participant.
        var source = _dbContext.Conversations
            .AsNoTracking()
            .Where(conversation =>
                conversation.UserAId == userId ||
                conversation.UserBId == userId);

        if (conversationId.HasValue)
        {
            source = source.Where(conversation =>
                conversation.Id == conversationId.Value);
        }

        var conversations = source.Select(conversation => new
        {
            conversation.Id,
            conversation.CreatedAt,
            conversation.LastMessageAt,

            OtherUserId =
                conversation.UserAId == userId
                    ? conversation.UserBId
                    : conversation.UserAId
        });

        var query =
            from conversation in conversations

            join user in _dbContext.Users.AsNoTracking()
                on conversation.OtherUserId equals user.Id

            join profile in
                _dbContext.PlayerProfiles.AsNoTracking()
                on conversation.OtherUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby
                (conversation.LastMessageAt
                    ?? conversation.CreatedAt) descending,
                conversation.Id descending

            select new ConversationReadModel(
                conversation.Id,
                conversation.OtherUserId,

                user.UserName ?? string.Empty,

                profile == null ||
                profile.DisplayName == null ||
                profile.DisplayName.Trim() == string.Empty
                    ? user.UserName ?? "Unknown player"
                    : profile.DisplayName,

                profile == null
                    ? string.Empty
                    : profile.AvatarUrl ?? string.Empty,

                conversation.CreatedAt,
                conversation.LastMessageAt,

                _dbContext.PrivateMessages.Count(
                    message =>
                        message.ConversationId ==
                            conversation.Id &&
                        message.SenderUserId != userId &&
                        message.ReadAt == null))
            {
                LastMessagePreview =
                    _dbContext.PrivateMessages
                        .AsNoTracking()
                        .Where(message =>
                            message.ConversationId ==
                                conversation.Id)
                        .OrderByDescending(message =>
                            message.CreatedAt)
                        .ThenByDescending(message =>
                            message.Id)
                        .Select(message =>
                            message.Content)
                        .FirstOrDefault()
                    ?? string.Empty,

                LastMessageSenderUserId =
                    _dbContext.PrivateMessages
                        .AsNoTracking()
                        .Where(message =>
                            message.ConversationId ==
                                conversation.Id)
                        .OrderByDescending(message =>
                            message.CreatedAt)
                        .ThenByDescending(message =>
                            message.Id)
                        .Select(message =>
                            (Guid?)message.SenderUserId)
                        .FirstOrDefault()
            };

        return query;
    }




    public async Task AddConversationAsync(
        Conversation conversation,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Conversations.AddAsync(
            conversation,
            cancellationToken);
    }


    public async Task<IReadOnlyList<PrivateMessageReadModel>>
        GetPrivateMessagesAsync(
            Guid conversationId,
            DateTimeOffset? before,
            int take,
            CancellationToken cancellationToken = default)
    {
        var messages =
            _dbContext.PrivateMessages
                .AsNoTracking()
                .Where(message =>
                    message.ConversationId == conversationId);

        if (before.HasValue)
        {
            messages = messages.Where(
                message =>
                    message.CreatedAt < before.Value);
        }

        var query =
            from message in messages

            join user in _dbContext.Users.AsNoTracking()
                on message.SenderUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on message.SenderUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby message.CreatedAt descending,
                message.Id descending

            select new PrivateMessageReadModel(
                message.Id,
                message.ConversationId,
                message.SenderUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                message.Content,
                message.CreatedAt,
                message.ReadAt);

        return await query
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    public async Task AddPrivateMessageAsync(
        PrivateMessage message,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.PrivateMessages.AddAsync(
            message,
            cancellationToken);
    }


    public async Task<int> MarkConversationReadAsync(
        Guid conversationId,
        Guid readerUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        var unreadMessages =
            await _dbContext.PrivateMessages
                .Where(message =>
                    message.ConversationId == conversationId
                    && message.SenderUserId != readerUserId
                    && message.ReadAt == null)
                .ToListAsync(cancellationToken);

        foreach (var message in unreadMessages)
        {
            message.MarkRead(now);
        }

        return unreadMessages.Count;
    }


    public async Task<IReadOnlyList<GameMessageReadModel>>
        GetGameMessagesAsync(
            Guid gameId,
            DateTimeOffset? before,
            int take,
            CancellationToken cancellationToken = default)
    {
        var messages =
            _dbContext.GameMessages
                .AsNoTracking()
                .Where(message =>
                    message.GameId == gameId);

        if (before.HasValue)
        {
            messages = messages.Where(
                message =>
                    message.CreatedAt < before.Value);
        }

        var query =
            from message in messages

            join user in _dbContext.Users.AsNoTracking()
                on message.SenderUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on message.SenderUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby message.CreatedAt descending,
                message.Id descending

            select new GameMessageReadModel(
                message.Id,
                message.GameId,
                message.SenderUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                message.Content,
                message.CreatedAt);

        return await query
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    public async Task AddGameMessageAsync(
        GameMessage message,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.GameMessages.AddAsync(
            message,
            cancellationToken);
    }

    public async Task<int> GetUnreadPrivateMessageCountAsync(
        Guid userId,
        CancellationToken ct = default)
    {
        var query =
            from message in _dbContext.PrivateMessages.AsNoTracking()

            join conversation in _dbContext.Conversations.AsNoTracking()
                on message.ConversationId equals conversation.Id

            where message.ReadAt == null
                && message.SenderUserId != userId
                && (
                    conversation.UserAId == userId
                    || conversation.UserBId == userId
                )

            select message.Id;

        return await query.CountAsync(ct);
    }
}
