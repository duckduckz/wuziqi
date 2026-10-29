namespace CloudBoardArena.Application.Common.Realtime.Events;

public sealed record NotificationReceivedEventDto(
    Guid Id,
    NotificationType Type,
    string Title,
    string Message,
    Guid? RelatedEntityId,
    DateTimeOffset CreatedAt,
    bool IsRead);


public sealed record UnreadCountsChangedEventDto(
    int FriendRequests,
    int Messages,
    int Notifications);
