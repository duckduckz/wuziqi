namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record FriendRequestReceivedEventDto(
    Guid FriendRequestId,
    RealtimeUserDto Sender,
    DateTimeOffset CreatedAt
);

public sealed record FriendRequestAcceptedEventDto(
    Guid FriendRequestId,
    RealtimeUserDto Friend,
    DateTimeOffset AcceptedAt
);

public sealed record FriendListUpdatedEventDto(
    Guid ChangedUserId,
    DateTimeOffset? UpdatedAt
);
