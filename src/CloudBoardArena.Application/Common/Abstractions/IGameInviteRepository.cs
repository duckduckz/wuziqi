namespace CloudBoardArena.Application.Common.Abstractions;

public interface IGameInviteRepository
{
    Task<GameInvite> GetByIdAsync(
        Guid inviteId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<GameInviteReadModel>> GetPendingForUserAsync(
        Guid inviteeUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    Task<bool> PendingInviteExistsAsync(
        Guid inviterUserId,
        Guid inviteeUserId,
        Guid roomId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        GameInvite invite,
        CancellationToken cancellationToken = default);


    Task<GameInviteParticipantsReadModel>
        GetParticipantsAsync(
            Guid inviteId,
            CancellationToken ct = default);

    Task LockInviteAsync(
        Guid inviteId,
        CancellationToken ct = default);

    Task<IReadOnlyList<Guid>> GetExpiredPendingIdsAsync(
        DateTimeOffset now,
        int take,
        CancellationToken ct = default);

    Task<bool> HasPendingInviteForRoomAsync(
        Guid roomId,
        Guid inviteeUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);


    Task<long> CountSentAsync(
        Guid inviterUserId,
        CancellationToken ct = default);

    Task<IReadOnlyList<SentGameInviteReadModel>> GetSentAsync(
        Guid inviterUserId,
        int skip,
        int take,
        CancellationToken ct = default);

    Task<int> CancelPendingForRoomAsync(
        Guid roomId,
        DateTimeOffset now,
        Guid? excludeInviteId = null,
        CancellationToken ct = default);

}
