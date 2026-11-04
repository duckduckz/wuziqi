namespace CloudBoardArena.Application.Social.Abstractions;

public interface ISocialService
{
    Task<IReadOnlyList<FriendReadModel>>
        GetFriendsAsync(
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FriendRequestReadModel>>
        GetReceivedRequestsAsync(
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FriendRequestReadModel>>
        GetSentRequestsAsync(
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<BlockedUserReadModel>>
        GetBlockedUsersAsync(
            CancellationToken cancellationToken = default);


    Task<FriendRequestResult> SendRequestAsync(
        Guid receiverUserId,
        CancellationToken cancellationToken = default);

    Task<FriendRequestResult> AcceptRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default);

    Task<FriendRequestResult> DeclineRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default);

    Task<FriendRequestResult> CancelRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default);


    Task RemoveFriendAsync(
        Guid friendUserId,
        CancellationToken cancellationToken = default);


    Task<BlockUserResult> BlockUserAsync(
        Guid blockedUserId,
        CancellationToken cancellationToken = default);

    Task UnblockUserAsync(
        Guid blockedUserId,
        CancellationToken cancellationToken = default);
}
