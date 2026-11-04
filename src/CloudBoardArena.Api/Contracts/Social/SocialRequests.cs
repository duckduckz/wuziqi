namespace CloudBoardArena.Api.Contracts.Social;

public sealed record SendFriendRequestRequest(
    Guid ReceiverUserId);


public sealed record BlockUserRequest(
    Guid BlockedUserId);
