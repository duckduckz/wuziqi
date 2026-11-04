namespace CloudBoardArena.Application.Social.Models;

public sealed record FriendRequestResult(
    Guid RequestId,
    Guid SenderUserId,
    Guid ReceiverUserId,
    FriendRequestStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? RespondedAt);


public sealed record BlockUserResult(
    Guid BlockedUserId,
    DateTimeOffset BlockedAt);
