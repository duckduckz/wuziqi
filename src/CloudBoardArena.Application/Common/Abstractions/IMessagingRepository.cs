namespace CloudBoardArena.Application.Common.Abstractions;

public interface IMessagingRepository
{
    Task<IReadOnlyList<LobbyMessageReadModel>> GetLobbyMessagesAsync(
        DateTimeOffset? before,
        int take,
        CancellationToken cancellationToken = default);

    Task AddLobbyMessageAsync(
        LobbyMessage message,
        CancellationToken cancellationToken = default);


    Task<Conversation> GetConversationAsync(
        Guid conversationId,
        CancellationToken cancellationToken = default);

    Task<Conversation> GetConversationByUsersAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<ConversationReadModel>> GetConversationsAsync(
        Guid userId,
        int skip,
        int take,
        CancellationToken cancellationToken = default);


    Task<ConversationReadModel> GetConversationDetailsAsync(
        Guid userId,
        Guid conversationId,
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<RoomMessageReadModel>>
        GetRoomMessagesAsync(
            Guid roomId,
            DateTimeOffset? before,
            int take,
            CancellationToken cancellationToken = default
        );

    Task AddRoomMessageAsync(
        RoomMessage message,
        CancellationToken cancellationToken = default);

    Task AddConversationAsync(
        Conversation conversation,
        CancellationToken cancellationToken = default);

    Task<long> CountConversationsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PrivateMessageReadModel>> GetPrivateMessagesAsync(
        Guid conversationId,
        DateTimeOffset? before,
        int take,
        CancellationToken cancellationToken = default);

    Task<int> GetUnreadPrivateMessageCountAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task AddPrivateMessageAsync(
        PrivateMessage message,
        CancellationToken cancellationToken = default);

    Task<int> MarkConversationReadAsync(
        Guid conversationId,
        Guid readerUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<GameMessageReadModel>> GetGameMessagesAsync(
        Guid gameId,
        DateTimeOffset? before,
        int take,
        CancellationToken cancellationToken = default);

    Task AddGameMessageAsync(
        GameMessage message,
        CancellationToken cancellationToken = default);
}
