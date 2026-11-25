namespace CloudBoardArena.Application.Messaging.Abstractions;

public interface IMessagingService
{
    //lobby chat
    Task<IReadOnlyList<LobbyMessageReadModel>>
        GetLobbyMessagesAsync(
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default
        );

    Task<LobbyMessageReadModel> SendLobbyMessageAsync(
        string content,
        CancellationToken ct = default
    );

    Task<IReadOnlyList<GameMessageReadModel>>
        GetGameMessagesAsync(
            Guid gameId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default
        );

    Task<GameMessageReadModel> SendGameMessageAsync(
        Guid gameId,
        string content,
        CancellationToken ct = default);


    // private conversation
    Task<Guid> GetOrCreateConversationAsync(
        Guid otherUserId,
        CancellationToken ct = default);

    Task<PagedResult<ConversationReadModel>>
        GetConversationsAsync(
            PageRequest page,
            CancellationToken ct = default);


    Task<ConversationReadModel> GetConversationDetailsAsync(
        Guid conversationId,
        CancellationToken ct = default);


    Task<IReadOnlyList<PrivateMessageReadModel>>
        GetPrivateMessagesAsync(
            Guid conversationId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default);

    Task<PrivateMessageReadModel> SendPrivateMessageAsync(
        Guid conversationId,
        string content,
        CancellationToken ct = default);

    // room chat history
    Task<IReadOnlyList<RoomMessageReadModel>>
        GetRoomMessagesAsync(
            Guid roomId,
            DateTimeOffset? before,
            int take,
            CancellationToken ct = default);

    // send a room chat message
    Task<RoomMessageReadModel>
        SendRoomMessageAsync(
            Guid roomId,
            string content,
            CancellationToken ct = default);

    Task<int> MarkConversationReadAsync(
        Guid conversationId,
        CancellationToken ct = default);


    Task<int> GetUnreadCountAsync(
        CancellationToken ct = default);

}
