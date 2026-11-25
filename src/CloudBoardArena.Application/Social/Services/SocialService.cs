namespace CloudBoardArena.Application.Social.Services;

public sealed class SocialService : ISocialService
{
    private readonly ISocialRepository _socialRepository;
    private readonly IIdentityService _identityService;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUser _currentUser;
    private readonly TimeProvider _timeProvider;
    private readonly IPresenceReader _presenceReader;


    public SocialService(
        ISocialRepository socialRepository,
        IIdentityService identityService,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ICurrentUser currentUser,
        TimeProvider timeProvider,
        IPresenceReader presenceReader)
    {
        _socialRepository = socialRepository;
        _identityService = identityService;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _timeProvider = timeProvider;
        _presenceReader = presenceReader;
    }


    public async Task<IReadOnlyList<FriendReadModel>>
        GetFriendsAsync(
            CancellationToken cancellationToken = default)
    {
        var userId = GetCurrentUserId();

        // get friendship data from PostgreSQL.
        var friends = await _socialRepository.GetFriendsAsync(
            userId,
            cancellationToken);

        if (friends.Count == 0)
        {
            return Array.Empty<FriendReadModel>();
        }

        // presence from the realtime registry.
        var statuses = await _presenceReader.GetStatusesAsync(
            friends.Select(friend => friend.UserId),
            cancellationToken);

        // combine both sources into API read models.
        return friends.Select(friend =>
        {
            statuses.TryGetValue(
                friend.UserId,
                out var presence);

            return friend with
            {
                PresenceStatus =
                    presence?.Status ?? PresenceStatus.Offline,

                LastSeenAt = presence?.LastSeenAt
            };
        }).ToArray();
    }


    public Task<IReadOnlyList<FriendRequestReadModel>>
        GetReceivedRequestsAsync(
            CancellationToken cancellationToken = default)
    {
        return _socialRepository.GetReceivedRequestsAsync(
            GetCurrentUserId(),
            cancellationToken);
    }


    public Task<IReadOnlyList<FriendRequestReadModel>>
        GetSentRequestsAsync(
            CancellationToken cancellationToken = default)
    {
        return _socialRepository.GetSentRequestsAsync(
            GetCurrentUserId(),
            cancellationToken);
    }


    public Task<IReadOnlyList<BlockedUserReadModel>>
        GetBlockedUsersAsync(
            CancellationToken cancellationToken = default)
    {
        return _socialRepository.GetBlockedUsersAsync(
            GetCurrentUserId(),
            cancellationToken);
    }

    public async Task<FriendRequestResult> SendRequestAsync(
        Guid receiverUserId,
        CancellationToken cancellationToken = default)
    {
        var senderUserId = GetCurrentUserId();


        if (senderUserId == receiverUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotFriendSelf,
                "You cannot send a friend request to yourself.");
        }



        var sender = await FindRequiredUserAsync(
            senderUserId,
            cancellationToken);

        await FindRequiredUserAsync(
            receiverUserId,
            cancellationToken);

        var receiverRoles =
            await _identityService.GetRolesAsync(
                receiverUserId,
                cancellationToken);

        if (!receiverRoles.Contains(AppRoles.Player) &&
            !receiverRoles.Contains(AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Guest players cannot receive friend requests.");
        }



        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _socialRepository.LockPairAsync(
                    senderUserId,
                    receiverUserId,
                    ct);


                if (await _socialRepository.IsBlockedAsync(
                        senderUserId,
                        receiverUserId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.UserBlocked,
                        "A block prevents this friend request.");
                }


                if (await _socialRepository.FriendshipExistsAsync(
                        senderUserId,
                        receiverUserId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.AlreadyFriends,
                        "These users are already friends.");
                }


                if (await _socialRepository.PendingRequestExistsAsync(
                        senderUserId,
                        receiverUserId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.FriendRequestAlreadyExists,
                        "A pending friend request already exists.");
                }


                var now = _timeProvider.GetUtcNow();

                var request = new FriendRequest(
                    Guid.NewGuid(),
                    senderUserId,
                    receiverUserId,
                    now);


                await _socialRepository.AddFriendRequestAsync(
                    request,
                    ct);


                await _notificationRepository.AddAsync(
                    new Notification(
                        Guid.NewGuid(),
                        receiverUserId,
                        NotificationType.FriendRequestReceived,
                        "New friend request",
                        $"{sender.UserName} sent you a friend request.",
                        request.Id,
                        now),
                    ct);


                await _unitOfWork.SaveChangesAsync(ct);

                return MapRequest(request);
            },
            cancellationToken);
    }

    public Task<FriendRequestResult> AcceptRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default)
    {
        return ChangeRequestAsync(
            requestId,
            RequestAction.Accept,
            cancellationToken);
    }


    public Task<FriendRequestResult> DeclineRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default)
    {
        return ChangeRequestAsync(
            requestId,
            RequestAction.Decline,
            cancellationToken);
    }


    public Task<FriendRequestResult> CancelRequestAsync(
        Guid requestId,
        CancellationToken cancellationToken = default)
    {
        return ChangeRequestAsync(
            requestId,
            RequestAction.Cancel,
            cancellationToken);
    }

    private enum RequestAction
    {
        Accept,
        Decline,
        Cancel
    }

    private async Task<FriendRequestResult> ChangeRequestAsync(
        Guid requestId,
        RequestAction action,
        CancellationToken cancellationToken)
    {
        var actorUserId = GetCurrentUserId();


        // read immutable participant IDs without tracking.
        var participants =
            await _socialRepository.GetRequestParticipantsAsync(
                requestId,
                cancellationToken);

        if (participants is null)
        {
            throw AppException.NotFound(
                ErrorCodes.FriendRequestNotFound,
                "Friend request was not found.");
        }


        var authorizedUserId =
            action == RequestAction.Cancel
                ? participants.SenderUserId
                : participants.ReceiverUserId;


        if (actorUserId != authorizedUserId)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "You cannot perform this action on this friend request.");
        }


        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _socialRepository.LockPairAsync(
                    participants.SenderUserId,
                    participants.ReceiverUserId,
                    ct);


                // Load the tracked entity only AFTER acquiring the lock.
                var request =
                    await _socialRepository.GetRequestAsync(
                        requestId,
                        ct);


                if (request is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.FriendRequestNotFound,
                        "Friend request was not found.");
                }


                if (request.Status != FriendRequestStatus.Pending)
                {
                    throw AppException.Conflict(
                        ErrorCodes.FriendRequestAlreadyHandled,
                        "This friend request is no longer pending.");
                }


                var now = _timeProvider.GetUtcNow();


                switch (action)
                {
                    case RequestAction.Accept:
                        {
                            if (await _socialRepository.IsBlockedAsync(
                                request.SenderUserId,
                                request.ReceiverUserId,
                                ct))
                            {
                                throw AppException.Conflict(
                                ErrorCodes.UserBlocked,
                                "A block prevents accepting this request.");
                            }


                            if (await _socialRepository.FriendshipExistsAsync(
                                request.SenderUserId,
                                request.ReceiverUserId,
                                ct))
                            {
                                throw AppException.Conflict(
                                ErrorCodes.AlreadyFriends,
                                "These users are already friends.");
                            }


                            request.Accept(now);


                            await _socialRepository.AddFriendshipAsync(
                            new Friendship(
                                Guid.NewGuid(),
                                request.SenderUserId,
                                request.ReceiverUserId,
                                now),
                            ct);


                            var receiver =
                            await FindRequiredUserAsync(
                                actorUserId,
                                ct);


                            await _notificationRepository.AddAsync(
                            new Notification(
                                Guid.NewGuid(),
                                request.SenderUserId,
                                NotificationType.FriendRequestAccepted,
                                "Friend request accepted",
                                $"{receiver.UserName} accepted your friend request.",
                                request.Id,
                                now),
                            ct);

                            break;
                        }


                    case RequestAction.Decline:
                        request.Decline(now);
                        break;


                    case RequestAction.Cancel:
                        request.Cancel(now);
                        break;
                }


                await _unitOfWork.SaveChangesAsync(ct);

                return MapRequest(request);
            },
            cancellationToken);
    }

    public async Task RemoveFriendAsync(
        Guid friendUserId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();


        if (currentUserId == friendUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotFriendSelf,
                "You cannot remove yourself from your friends list.");
        }


        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _socialRepository.LockPairAsync(
                    currentUserId,
                    friendUserId,
                    ct);


                var friendship =
                    await _socialRepository.GetFriendshipAsync(
                        currentUserId,
                        friendUserId,
                        ct);


                if (friendship is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.NotFriends,
                        "These users are not friends.");
                }


                _socialRepository.RemoveFriendship(
                    friendship);


                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);
    }

    public async Task<BlockUserResult> BlockUserAsync(
        Guid blockedUserId,
        CancellationToken cancellationToken = default)
    {
        var blockerUserId = GetCurrentUserId();


        if (blockerUserId == blockedUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotBlockSelf,
                "You cannot block yourself.");
        }


        await FindRequiredUserAsync(
            blockedUserId,
            cancellationToken);


        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _socialRepository.LockPairAsync(
                    blockerUserId,
                    blockedUserId,
                    ct);


                var existingBlock =
                    await _socialRepository.GetBlockAsync(
                        blockerUserId,
                        blockedUserId,
                        ct);


                if (existingBlock is not null)
                {
                    throw AppException.Conflict(
                        ErrorCodes.AlreadyBlocked,
                        "You have already blocked this user.");
                }


                var now = _timeProvider.GetUtcNow();

                var block = new UserBlock(
                    Guid.NewGuid(),
                    blockerUserId,
                    blockedUserId,
                    now);


                await _socialRepository.AddBlockAsync(
                    block,
                    ct);


                // remove friendship if one exists.
                var friendship =
                    await _socialRepository.GetFriendshipAsync(
                        blockerUserId,
                        blockedUserId,
                        ct);


                if (friendship is not null)
                {
                    _socialRepository.RemoveFriendship(
                        friendship);
                }


                // Cancel Pending requests in BOTH directions.
                await _socialRepository
                    .CancelPendingRequestsBetweenAsync(
                        blockerUserId,
                        blockedUserId,
                        now,
                        ct);


                await _unitOfWork.SaveChangesAsync(ct);


                return new BlockUserResult(
                    blockedUserId,
                    now);
            },
            cancellationToken);
    }

    public async Task UnblockUserAsync(
        Guid blockedUserId,
        CancellationToken cancellationToken = default)
    {
        var blockerUserId = GetCurrentUserId();


        if (blockerUserId == blockedUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotBlockSelf,
                "You cannot unblock yourself.");
        }


        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _socialRepository.LockPairAsync(
                    blockerUserId,
                    blockedUserId,
                    ct);


                var block =
                    await _socialRepository.GetBlockAsync(
                        blockerUserId,
                        blockedUserId,
                        ct);


                if (block is null)
                {
                    // DELETE is idempotent.
                    return;
                }


                _socialRepository.RemoveBlock(block);


                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);
    }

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


    private async Task<IdentityUserInfo> FindRequiredUserAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var user = await _identityService.FindByIdAsync(
            userId,
            cancellationToken);


        if (user is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "User was not found.");
        }

        return user;
    }


    private static FriendRequestResult MapRequest(
        FriendRequest request)
    {
        return new FriendRequestResult(
            request.Id,
            request.SenderUserId,
            request.ReceiverUserId,
            request.Status,
            request.CreatedAt,
            request.RespondedAt);
    }
}
