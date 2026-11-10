namespace CloudBoardArena.Application.Common.Abstractions;

public interface IRealtimeNotifier
{
    // Lobby / Rooms

    Task RoomCreatedAsync(
        RoomCreatedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task RoomUpdatedAsync(
        RoomUpdatedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task RoomClosedAsync(
        RoomClosedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Room players

    Task PlayerJoinedAsync(
        PlayerJoinedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task PlayerLeftAsync(
        PlayerLeftEventDto eventData,
        CancellationToken cancellationToken = default);


    // Game

    Task GameStartedAsync(
        GameStartedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task MovePlacedAsync(
        MovePlacedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task TurnChangedAsync(
        TurnChangedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task GameEndedAsync(
        GameEndedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Messaging

    Task LobbyMessageReceivedAsync(
        LobbyMessageReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task GameMessageReceivedAsync(
        GameMessageReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task PrivateMessageReceivedAsync(
        Guid recipientUserId,
        PrivateMessageReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task RoomMessageReceivedAsync(
        RoomMessageReceivedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Notifications

    Task NotificationReceivedAsync(
        Guid recipientUserId,
        NotificationReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task UnreadCountsChangedAsync(
        Guid recipientUserId,
        UnreadCountsChangedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Social

    Task FriendRequestReceivedAsync(
        Guid recipientUserId,
        FriendRequestReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task FriendRequestAcceptedAsync(
        Guid recipientUserId,
        FriendRequestAcceptedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task FriendListUpdatedAsync(
        Guid recipientUserId,
        FriendListUpdatedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Game invites

    Task GameInviteReceivedAsync(
        Guid recipientUserId,
        GameInviteReceivedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task GameInviteAcceptedAsync(
        Guid recipientUserId,
        GameInviteAcceptedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Presence

    Task PresenceChangedAsync(
        IReadOnlyCollection<Guid> recipientUserIds,
        PresenceChangedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Connection state

    Task PlayerDisconnectedAsync(
        PlayerDisconnectedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task PlayerReconnectedAsync(
        PlayerReconnectedEventDto eventData,
        CancellationToken cancellationToken = default);


    // Spectators

    Task SpectatorJoinedAsync(
        SpectatorJoinedEventDto eventData,
        CancellationToken cancellationToken = default);

    Task SpectatorLeftAsync(
        SpectatorLeftEventDto eventData,
        CancellationToken cancellationToken = default);

    // draw
    Task DrawOfferChangedAsync(
        DrawOfferChangedEventDto eventData,
        CancellationToken cancellationToken = default);
}
