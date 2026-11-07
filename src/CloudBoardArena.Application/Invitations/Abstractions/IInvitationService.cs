namespace CloudBoardArena.Application.Invitations.Abstractions;

public interface IInvitationService
{
    Task<GameInviteResult> SendAsync(
        Guid inviteeUserId,
        Guid roomId,
        CancellationToken ct = default);

    Task<IReadOnlyList<GameInviteReadModel>>
        GetReceivedAsync(
            CancellationToken ct = default);

    Task<AcceptedInviteResult> AcceptAsync(
        Guid inviteId,
        CancellationToken ct = default);

    Task<GameInviteResult> DeclineAsync(
        Guid inviteId,
        CancellationToken ct = default);

    Task<GameInviteResult> CancelAsync(
        Guid inviteId,
        CancellationToken ct = default);

    Task<int> ExpireDueAsync(
        int take,
        CancellationToken ct = default);


    Task<PagedResult<SentGameInviteReadModel>> GetSentAsync(
        PageRequest page,
        CancellationToken ct = default);

}
