namespace CloudBoardArena.Application.Invitations.Services;

public sealed class InvitationService : IInvitationService
{
    private static readonly TimeSpan InviteLifetime =
        TimeSpan.FromMinutes(30);

    private readonly IGameInviteRepository _invites;
    private readonly IRoomRepository _rooms;
    private readonly IRoomEnrollmentService _enrollment;
    private readonly ISocialRepository _social;
    private readonly IIdentityService _identity;
    private readonly INotificationRepository _notifications;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public InvitationService(
        IGameInviteRepository invites,
        IRoomRepository rooms,
        IRoomEnrollmentService enrollment,
        ISocialRepository social,
        IIdentityService identity,
        INotificationRepository notifications,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _invites = invites;
        _rooms = rooms;
        _enrollment = enrollment;
        _social = social;
        _identity = identity;
        _notifications = notifications;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    // 1. SEND INVITATION
    public async Task<GameInviteResult> SendAsync(
        Guid inviteeUserId,
        Guid roomId,
        CancellationToken ct = default)
    {
        var inviterId = GetCurrentUserId();

        if (inviterId == inviteeUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotInviteSelf,
                "You cannot invite yourself.");
        }

        var recipient = await _identity.FindByIdAsync(
            inviteeUserId, ct);

        if (recipient is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "User was not found.");
        }

        return await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                await _rooms.LockRoomAsync(
                    roomId, token);

                await _social.LockPairAsync(
                    inviterId, inviteeUserId, token);

                var room = await _rooms.GetByIdAsync(
                    roomId, token);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                if (room.HostUserId != inviterId)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotRoomHost,
                        "Only the room host can invite players.");
                }

                if (room.Status != RoomStatus.Waiting)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteRoomUnavailable,
                        "Room is no longer waiting for a player.");
                }
                var playerCount = await _rooms.GetActivePlayerCountAsync(
                    roomId,
                    token
                );

                if (playerCount != 1)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteRoomUnavailable,
                        "the room has no available player sear"
                    );
                }

                if (await _social.IsBlockedAsync(
                        inviterId, inviteeUserId, token))
                {
                    throw AppException.Conflict(
                        ErrorCodes.UserBlocked,
                        "A block prevents this invitation.");
                }

                if (!await _social.FriendshipExistsAsync(
                        inviterId, inviteeUserId, token))
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteNotFriend,
                        "You can invite friends only.");
                }

                var now = _clock.GetUtcNow();

                if (await _invites.PendingInviteExistsAsync(
                        inviterId,
                        inviteeUserId,
                        roomId,
                        now,
                        token))
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteAlreadyExists,
                        "A pending invitation already exists.");
                }

                var invite = new GameInvite(
                    Guid.NewGuid(),
                    inviterId,
                    inviteeUserId,
                    roomId,
                    now,
                    now.Add(InviteLifetime));

                await _invites.AddAsync(invite, token);

                var sender = await _identity.FindByIdAsync(
                    inviterId, token);

                await _notifications.AddAsync(
                    new Notification(
                        Guid.NewGuid(),
                        inviteeUserId,
                        NotificationType.GameInviteReceived,
                        "Game invitation",
                        $"{sender?.UserName} invited you to play Gomoku.",
                        invite.Id,
                        now),
                    token);

                await _unitOfWork.SaveChangesAsync(token);

                return Map(invite);
            }, ct);
    }

    // 2. RECEIVED PENDING INVITATIONS
    public Task<IReadOnlyList<GameInviteReadModel>>
        GetReceivedAsync(CancellationToken ct = default)
    {
        return _invites.GetPendingForUserAsync(
            GetCurrentUserId(),
            _clock.GetUtcNow(),
            ct);
    }


    public async Task<PagedResult<SentGameInviteReadModel>>
        GetSentAsync(
            PageRequest page,
            CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var inviterId = GetCurrentUserId();

        var totalCount = await _invites.CountSentAsync(
            inviterId,
            ct);

        var items = await _invites.GetSentAsync(
            inviterId,
            page.Skip,
            page.Take,
            ct);

        return new PagedResult<SentGameInviteReadModel>(
            items,
            page.Page,
            page.PageSize,
            totalCount);
    }


    // 3. ACCEPT INVITATION
    public async Task<AcceptedInviteResult> AcceptAsync(
        Guid inviteId,
        CancellationToken ct = default)
    {
        var actorId = GetCurrentUserId();

        var participants =
            await GetRequiredParticipantsAsync(inviteId, ct);

        if (participants.InviteeUserId != actorId)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Only the recipient can accept this invitation.");
        }

        return await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {
                // membership → room lock order.
                await _rooms.LockUserMembershipAsync(
                    actorId, token);

                await _rooms.LockRoomAsync(
                    participants.RoomId, token);

                // serialize against blocking.
                await _social.LockPairAsync(
                    participants.InviterUserId,
                    actorId,
                    token);

                //serialize invitation status transitions.
                await _invites.LockInviteAsync(
                    inviteId, token);

                var invite = await GetRequiredInviteAsync(
                    inviteId, token);

                var now = _clock.GetUtcNow();

                EnsurePendingAndUnexpired(invite, now);

                var room = await _rooms.GetByIdAsync(
                    invite.RoomId, token);

                if (room is null
                    || room.Status != RoomStatus.Waiting
                    || room.HostUserId != invite.InviterUserId)
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteRoomUnavailable,
                        "The invited room is no longer available.");
                }

                if (await _social.IsBlockedAsync(
                        invite.InviterUserId,
                        actorId,
                        token))
                {
                    throw AppException.Conflict(
                        ErrorCodes.UserBlocked,
                        "A block prevents accepting this invitation.");
                }

                if (!await _social.FriendshipExistsAsync(
                        invite.InviterUserId,
                        actorId,
                        token))
                {
                    throw AppException.Conflict(
                        ErrorCodes.GameInviteNotFriend,
                        "The players are no longer friends.");
                }

                // join implementation.No nested transaction is opened.
                await _enrollment.JoinLockedAsync(
                    invite.RoomId,
                    actorId,
                    password: null,
                    authorizedInvitation: true,
                    ct: token);

                invite.Accept(now);

                // keep accepted invitation, but all other pending invites for this room are cancelled
                await _invites.CancelPendingForRoomAsync(
                    invite.RoomId,
                    now,
                    excludeInviteId: invite.Id,
                    ct: token
                );

                await _notifications.AddAsync(
                    new Notification(
                        Guid.NewGuid(),
                        invite.InviterUserId,
                        NotificationType.GameInviteAccepted,
                        "Game invitation accepted",
                        "Your invitation was accepted.",
                        invite.Id,
                        now),
                    token);

                await _unitOfWork.SaveChangesAsync(token);

                return new AcceptedInviteResult(
                    invite.Id,
                    invite.RoomId,
                    GameId: null);
            }, ct);
    }

    // 4. DECLINE
    public Task<GameInviteResult> DeclineAsync(
        Guid inviteId,
        CancellationToken ct = default)
    {
        return ChangeStatusAsync(
            inviteId,
            decline: true,
            ct);
    }

    // 5. CANCEL
    public Task<GameInviteResult> CancelAsync(
        Guid inviteId,
        CancellationToken ct = default)
    {
        return ChangeStatusAsync(
            inviteId,
            decline: false,
            ct);
    }

    private async Task<GameInviteResult> ChangeStatusAsync(
        Guid inviteId,
        bool decline,
        CancellationToken ct)
    {
        var actorId = GetCurrentUserId();

        var participants =
            await GetRequiredParticipantsAsync(inviteId, ct);

        var authorizedId = decline
            ? participants.InviteeUserId
            : participants.InviterUserId;

        if (actorId != authorizedId)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "You cannot change this invitation.");
        }

        return await _unitOfWork.ExecuteInTransactionAsync(
            async token =>
            {

                await _rooms.LockRoomAsync(
                    participants.RoomId,
                    token
                );

                await _invites.LockInviteAsync(
                    inviteId,
                    token
                );

                await _invites.LockInviteAsync(inviteId, token);

                var invite = await GetRequiredInviteAsync(
                    inviteId, token);

                var now = _clock.GetUtcNow();

                EnsurePendingAndUnexpired(invite, now);

                if (decline)
                {
                    invite.Decline(now);
                }
                else
                {
                    invite.Cancel(now);
                }

                await _unitOfWork.SaveChangesAsync(token);

                return Map(invite);
            }, ct);
    }

    // 6. AUTOMATIC EXPIRATION
    public async Task<int> ExpireDueAsync(
        int take,
        CancellationToken ct = default)
    {
        if (take < 1 || take > 500)
        {
            throw new ArgumentOutOfRangeException(nameof(take));
        }

        var now = _clock.GetUtcNow();

        var ids = await _invites.GetExpiredPendingIdsAsync(
            now, take, ct);

        var expiredCount = 0;

        foreach (var id in ids)
        {
            var expired = await _unitOfWork
                .ExecuteInTransactionAsync(
                    async token =>
                    {
                        var participants =
                            await _invites.GetParticipantsAsync(id, token);

                        if (participants is null)
                        {
                            return false;
                        }

                        await _rooms.LockRoomAsync(
                            participants.RoomId,
                            token);

                        await _invites.LockInviteAsync(id, token);

                        var invite =
                            await _invites.GetByIdAsync(id, token);

                        if (invite is null
                            || !invite.IsExpired(
                                _clock.GetUtcNow()))
                        {
                            return false;
                        }

                        invite.Expire(_clock.GetUtcNow());

                        await _unitOfWork.SaveChangesAsync(token);

                        return true;
                    }, ct);

            if (expired)
            {
                expiredCount++;
            }
        }

        return expiredCount;
    }

    // HELPER FUNCTIONS

    private Guid GetCurrentUserId()
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }

        return _currentUser.UserId;
    }

    private async Task<GameInviteParticipantsReadModel>
        GetRequiredParticipantsAsync(
            Guid inviteId,
            CancellationToken ct)
    {
        return await _invites.GetParticipantsAsync(
            inviteId, ct)
            ?? throw AppException.NotFound(
                ErrorCodes.GameInviteNotFound,
                "Invitation was not found.");
    }

    private async Task<GameInvite> GetRequiredInviteAsync(
        Guid inviteId,
        CancellationToken ct)
    {
        return await _invites.GetByIdAsync(
            inviteId, ct)
            ?? throw AppException.NotFound(
                ErrorCodes.GameInviteNotFound,
                "Invitation was not found.");
    }

    private static void EnsurePendingAndUnexpired(
        GameInvite invite,
        DateTimeOffset now)
    {
        if (invite.Status != GameInviteStatus.Pending)
        {
            throw AppException.Conflict(
                ErrorCodes.GameInviteAlreadyHandled,
                "Invitation is no longer pending.");
        }

        if (invite.IsExpired(now))
        {
            throw AppException.Conflict(
                ErrorCodes.GameInviteExpired,
                "Invitation has expired.");
        }
    }

    private static GameInviteResult Map(GameInvite invite)
    {
        return new GameInviteResult(
            invite.Id,
            invite.InviterUserId,
            invite.InviteeUserId,
            invite.RoomId,
            invite.Status,
            invite.CreatedAt,
            invite.ExpiresAt,
            invite.RespondedAt);
    }
}
