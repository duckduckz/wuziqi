namespace CloudBoardArena.Application.Common.Abstractions;

public interface ISocialRepository
{
    Task<IReadOnlyList<FriendReadModel>> GetFriendsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FriendRequestReadModel>> GetReceivedRequestsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FriendRequestReadModel>> GetSentRequestsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<FriendRequest> GetRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default);

    Task<bool> PendingRequestExistsAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);

    Task<bool> FriendshipExistsAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);

    Task<Friendship> GetFriendshipAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);

    Task<bool> IsBlockedAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);

    Task<UserBlock> GetBlockAsync(
        Guid blockerUserId,
        Guid blockedUserId,
        CancellationToken cancellationToken = default);

    Task AddFriendRequestAsync(
        FriendRequest request,
        CancellationToken cancellationToken = default);

    Task AddFriendshipAsync(
        Friendship friendship,
        CancellationToken cancellationToken = default);

    Task AddBlockAsync(
        UserBlock block,
        CancellationToken cancellationToken = default);

    void RemoveFriendship(
        Friendship friendship);

    void RemoveBlock(
        UserBlock block);

    Task<int> CancelPendingRequestsBetweenAsync(
        Guid firstUserId,
        Guid secondUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);


    Task<FriendRequestParticipantsReadModel>
        GetRequestParticipantsAsync(
            Guid requestId,
            CancellationToken cancellationToken = default);


    Task<IReadOnlyList<BlockedUserReadModel>>
        GetBlockedUsersAsync(
            Guid userId,
            CancellationToken cancellationToken = default);


    Task LockPairAsync(
        Guid firstUserId,
        Guid secondUserId,
        CancellationToken cancellationToken = default);
}
