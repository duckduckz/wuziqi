namespace CloudBoardArena.Application.Rooms.Services;

public sealed class RoomService : IRoomService
{
    private const int MaxPlayers = 2;
    private const int MinPasswordLength = 8;
    private const int MaxPasswordLength = 128;

    private readonly IRoomRepository _roomRepository;
    private readonly IGameRepository _gameRepository;
    private readonly IPlayerRepository _playerRepository;
    private readonly IIdentityService _identityService;
    private readonly IRoomPasswordService _passwordService;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IGameSettlementService _gameSettlementService;
    private readonly IRoomEnrollmentService _enrollment;
    private readonly IRealtimeNotifier _notifier;
    private readonly ISpectatorCountReader _spectatorCounts;
    private readonly IGameInviteRepository _gameInviteRepository;

    public RoomService(
        IRoomRepository roomRepository,
        IGameRepository gameRepository,
        IPlayerRepository playerRepository,
        IIdentityService identityService,
        IRoomPasswordService passwordService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IGameSettlementService gameSettlementService,
        IRoomEnrollmentService enrollment,
        IRealtimeNotifier notifier,
        ISpectatorCountReader spectatorCounts,
        IGameInviteRepository gameInviteRepository)
    {
        _roomRepository = roomRepository;
        _gameRepository = gameRepository;
        _playerRepository = playerRepository;
        _identityService = identityService;
        _passwordService = passwordService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _gameSettlementService = gameSettlementService;
        _enrollment = enrollment;
        _notifier = notifier;
        _spectatorCounts = spectatorCounts;
        _gameInviteRepository = gameInviteRepository;


    }

    // 1. GET ROOM LIST

    public async Task<PagedResult<RoomListItemReadModel>>
        GetRoomsAsync(
            RoomStatus? status,
            RoomVisibility? visibility,
            PageRequest page,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var totalCount =
            await _roomRepository.CountRoomListAsync(
                status,
                visibility,
                cancellationToken);

        var items =
            await _roomRepository.GetRoomListAsync(
                status,
                visibility,
                page.Skip,
                page.Take,
                cancellationToken);

        var enrichedItems = items.Select(room =>
        {
            var spectatorCount = 
                room.Status == RoomStatus.Playing &&
                room.GameId is Guid gameId
                    ? _spectatorCounts.GetSpectatorCount(gameId)
                    : 0;

            return room with
            {
                SpectatorCount = spectatorCount
            };
        }).ToArray();

        return new PagedResult<RoomListItemReadModel>(
            enrichedItems,
            page.Page,
            page.PageSize,
            totalCount);
    }


    // 2. GET ONE ROOM BY ID
    public async Task<RoomDetailsResult> GetRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        var room = await _roomRepository.GetByIdAsync(
            roomId,
            cancellationToken);

        if (room is null)
        {
            throw AppException.NotFound(
                ErrorCodes.RoomNotFound,
                "Room was not found.");
        }

        var memberships =
            await _roomRepository.GetActivePlayersAsync(
                roomId,
                cancellationToken);

        var players = new List<RoomMemberResult>();

        foreach (var membership in memberships)
        {
            var user =
                await _identityService.FindByIdAsync(
                    membership.UserId,
                    cancellationToken);

            if (user is null)
            {
                throw new InvalidOperationException(
                    "A room membership references a missing user.");
            }

            var profile =
                await _playerRepository.GetProfileAsync(
                    membership.UserId,
                    cancellationToken);

            players.Add(
                new RoomMemberResult(
                    membership.UserId,
                    user.UserName,
                    profile?.DisplayName ?? user.UserName,
                    membership.UserId == room.HostUserId,
                    membership.JoinedAt));
        }

        var game =
            await _gameRepository.GetLatestByRoomIdAsync(
                roomId,
                cancellationToken);

        return new RoomDetailsResult(
            room.Id,
            room.Name,
            room.HostUserId,
            room.Visibility,
            room.Status,
            room.AllowSpectators,
            room.PasswordHash is not null,
            players.Count,
            MaxPlayers,
            players,
            game?.Id,
            room.CreatedAt,
            room.StartedAt,
            room.FinishedAt,
            room.ClosedAt)
        {
            SpectatorCount = room.Status == RoomStatus.Playing && game is not null
                ? _spectatorCounts.GetSpectatorCount(game.Id)
                : 0
        };
    }


    public async Task<RoomDetailsResult>
        GetRoomForViewerAsync(
            Guid roomId,
            CancellationToken cancellationToken = default)
    {
        // 1. Find the requested room.
        var room = await _roomRepository.GetByIdAsync(
            roomId,
            cancellationToken);

        if (room is null)
        {
            throw AppException.NotFound(
                ErrorCodes.RoomNotFound,
                "Room was not found.");
        }

        // 2. Public room details can be viewed by anyone.
        if (room.Visibility == RoomVisibility.Public)
        {
            return await GetRoomAsync(
                roomId,
                cancellationToken);
        }

        // 3. Private-room full details require authentication.
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required to view private rooms.");
        }

        var viewerId = _currentUser.UserId;

        // 4. The room host may view their own room,
        // including after it has closed.
        if (room.HostUserId == viewerId)
        {
            return await GetRoomAsync(
                roomId,
                cancellationToken);
        }

        // 5. Active room players may view full details.
        var isActivePlayer =
            await _roomRepository.IsUserInRoomAsync(
                roomId,
                viewerId,
                cancellationToken);

        if (isActivePlayer)
        {
            return await GetRoomAsync(
                roomId,
                cancellationToken);
        }

        // 6. A valid pending invitation grants read access
        // while the private room is still waiting.
        if (room.CanJoin())
        {
            var hasInvitation =
                await _gameInviteRepository
                    .HasPendingInviteForRoomAsync(
                        roomId,
                        viewerId,
                        _timeProvider.GetUtcNow(),
                        cancellationToken);

            if (hasInvitation)
            {
                return await GetRoomAsync(
                    roomId,
                    cancellationToken);
            }
        }

        // 7. Everyone else is denied full room details.
        throw AppException.Forbidden(
            ErrorCodes.Forbidden,
            "You cannot view this private room's details.");
    }


    // 3. CREATE ROOM
    public async Task<RoomDetailsResult> CreateRoomAsync(
        CreateRoomCommand command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var hostUserId = GetCurrentUserId();

        ValidateCreateCommand(command);

        var now = _timeProvider.GetUtcNow();
        var roomId = Guid.NewGuid();

        // no raw room password.
        var passwordHash =
            command.Visibility == RoomVisibility.Private
                ? _passwordService.HashPassword(command.Password)
                : null;

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // prevent this user from creating multiple active rooms concurrently.
                await _roomRepository.LockUserMembershipAsync(
                    hostUserId,
                    ct);

                if (await _roomRepository.HasActiveRoomAsync(
                        hostUserId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.AlreadyInRoom,
                        "Leave your current room before creating another.");
                }

                var room = new Room(
                    roomId,
                    hostUserId,
                    command.Name.Trim(),
                    command.Visibility,
                    now,
                    command.AllowSpectators,
                    passwordHash);

                // host automatically occupies the first seat.
                var hostMembership = new RoomPlayer(
                    Guid.NewGuid(),
                    roomId,
                    hostUserId,
                    now);

                await _roomRepository.AddAsync(
                    room,
                    ct);

                await _roomRepository.AddPlayerAsync(
                    hostMembership,
                    ct);

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        return await GetRoomAsync(
            roomId,
            cancellationToken);
    }

    // 4. JOIN ROOM
    public async Task<RoomDetailsResult> JoinRoomAsync(
        Guid roomId,
        JoinRoomCommand command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var userId = GetCurrentUserId();

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {

                await _roomRepository.LockUserMembershipAsync(
                    userId, ct);

                await _roomRepository.LockRoomAsync(
                    roomId, ct);

                await _enrollment.JoinLockedAsync(
                    roomId,
                    userId,
                    command.Password,
                    authorizedInvitation: false,
                    ct: ct);

                await _gameInviteRepository.CancelPendingForRoomAsync(
                    roomId,
                    _timeProvider.GetUtcNow(),
                    excludeInviteId: null,
                    ct: ct
                );

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        return await GetRoomAsync(
            roomId, cancellationToken);
    }

    public async Task<RoomDetailsResult>
        UpdateRoomSettingsAsync(
            Guid roomId,
            UpdateRoomSettingsCommand command,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var userId = GetCurrentUserId();

        // reuse existing validation.
        ValidateCreateCommand(
            new CreateRoomCommand(
                command.Name,
                command.Visibility,
                command.AllowSpectators,
                command.Password));

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _roomRepository.LockRoomAsync(
                    roomId,
                    ct);

                var room = await _roomRepository.GetByIdAsync(
                    roomId,
                    ct);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                if (room.HostUserId != userId)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotRoomHost,
                        "Only the room host can edit settings.");
                }

                if (room.Status != RoomStatus.Waiting && room.Status != RoomStatus.Finished)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "Room settings cannot be changed during a match or after closure.");
                }

                // no plaintext password.
                var passwordHash =
                    command.Visibility == RoomVisibility.Private
                        ? _passwordService.HashPassword(
                            command.Password!)
                        : null;

                room.UpdateSettings(
                    command.Name,
                    command.Visibility,
                    command.AllowSpectators,
                    passwordHash);

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        return await GetRoomAsync(
            roomId,
            cancellationToken);
    }

    // start the game manually

    public async Task<RoomDetailsResult> StartGameAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = GetCurrentUserId();

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // serialize all starts, joins, and leaves for this room.
                await _roomRepository.LockRoomAsync(
                    roomId,
                    ct);

                var room = await _roomRepository.GetByIdAsync(
                    roomId,
                    ct);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                // only the current host can start a match.
                if (room.HostUserId != currentUserId)
                {
                    throw AppException.Forbidden(
                        ErrorCodes.NotRoomHost,
                        "Only the room host can start a game.");
                }

                // new game allowed from Waiting or Finished, but never Playing or Closed.
                if (room.Status != RoomStatus.Waiting
                    && room.Status != RoomStatus.Finished)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "The room is not ready to start a game.");
                }

                var players =
                    await _roomRepository.GetActivePlayersAsync(
                        roomId,
                        ct);

                if (players.Count != Room.MaxPlayers)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "Two players are required to start a game.");
                }

                if (!players.Any(player =>
                        player.UserId == room.HostUserId))
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "The room host must occupy a player slot.");
                }

                var guest = players.Single(
                    player => player.UserId != room.HostUserId);

                // room may have completed games, but must not have a second active game.
                var activeGame =
                    await _gameRepository.GetActiveByRoomIdAsync(
                        roomId,
                        ct);

                if (activeGame is not null)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "A game is already active in this room.");
                }

                var previousGame =
                    await _gameRepository.GetLatestByRoomIdAsync(
                        roomId,
                        ct);

                // defensive consistency checks.
                if (room.Status == RoomStatus.Waiting
                    && previousGame is not null)
                {
                    throw AppException.Conflict(
                        ErrorCodes.ResourceConflict,
                        "A waiting room unexpectedly has a previous game.");
                }

                if (room.Status == RoomStatus.Finished
                    && (
                        previousGame is null ||
                        previousGame.Status != GameStatus.Finished
                    ))
                {
                    throw AppException.Conflict(
                        ErrorCodes.ResourceConflict,
                        "The previous game has not finished correctly.");
                }


                var now = _timeProvider.GetUtcNow();

                // match with at least one Guest is unranked.
                var hostRoles = await _identityService.GetRolesAsync(
                    room.HostUserId,
                    ct);

                var opponentRoles = await _identityService.GetRolesAsync(
                    guest.UserId,
                    ct);

                var isCasual =
                    hostRoles.Contains(AppRoles.Guest) ||
                    opponentRoles.Contains(AppRoles.Guest);


                var newGame = new Game(
                    Guid.NewGuid(),
                    roomId,
                    room.HostUserId,
                    guest.UserId,
                    now,
                    isCasual: isCasual);


                await _gameRepository.AddAsync(
                    newGame,
                    ct);

                // waiting -> playing or Finished -> playing.
                room.MarkPlaying(now);

                // game creation and room transition commit atomically.
                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        // return the room with its new latest Game ID.
        return await GetRoomAsync(
            roomId,
            cancellationToken);
    }


    // 5. LEAVE ROOM

    public async Task LeaveRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default)
    {
        var userId = GetCurrentUserId();

        GameEndedEventDto gameEndedEvent = null;

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _roomRepository.LockUserMembershipAsync(
                    userId,
                    ct);

                await _roomRepository.LockRoomAsync(
                    roomId,
                    ct);

                var room = await _roomRepository.GetByIdAsync(
                    roomId,
                    ct);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                var membership =
                    await _roomRepository.GetActivePlayerAsync(
                        roomId,
                        userId,
                        ct);

                if (membership is null)
                {
                    throw AppException.Conflict(
                        ErrorCodes.NotInRoom,
                        "You are not an active player in this room.");
                }

                var now = _timeProvider.GetUtcNow();

                switch (room.Status)
                {
                    case RoomStatus.Waiting:
                        {
                            // preserve existing pre-game behavior leaving as host closes the waiting room.
                            if (room.HostUserId == userId)
                            {
                                var activePlayers =
                                await _roomRepository.GetActivePlayersAsync(
                                    roomId,
                                    ct);

                                foreach (var player in activePlayers)
                                {
                                    var activeMembership =
                                    await _roomRepository.GetActivePlayerAsync(
                                        roomId,
                                        player.UserId,
                                        ct);

                                    activeMembership?.Leave(now);
                                }

                                room.Close(now);

                                await _gameInviteRepository
                                .CancelPendingForRoomAsync(
                                    roomId,
                                    now,
                                    excludeInviteId: null,
                                    ct: ct);
                            }
                            else
                            {
                                membership.Leave(now);
                            }

                            break;
                        }

                    case RoomStatus.Playing:
                        {
                            // leaving during play is a forfeit.
                            var settlement =
                            await FinishGameByForfeitAsync(
                                room,
                                userId,
                                now,
                                ct);

                            var finishedGame =
                            await _gameRepository.GetLatestByRoomIdAsync(
                                roomId,
                                ct);

                            if (finishedGame is null
                            || finishedGame.Status != GameStatus.Finished
                            || !finishedGame.Result.HasValue
                            || !finishedGame.FinishedAt.HasValue)
                            {
                                throw new InvalidOperationException(
                                "The forfeited game is missing its result.");
                            }

                            gameEndedEvent = new GameEndedEventDto(
                            finishedGame.Id,
                            finishedGame.Result.Value,
                            finishedGame.WinnerUserId,
                            finishedGame.FinishedAt.Value,
                            settlement.BlackPlayer,
                            settlement.WhitePlayer);

                            var remainingPlayers =
                            await _roomRepository.GetActivePlayersAsync(
                                roomId,
                                ct);

                            var remainingPlayer = remainingPlayers
                            .Single(player => player.UserId != userId);

                            membership.Leave(now);

                            if (room.HostUserId == userId)
                            {
                                room.TransferHost(
                                remainingPlayer.UserId);
                            }

                            break;
                        }

                    case RoomStatus.Finished:
                        {
                            var activePlayers =
                            await _roomRepository.GetActivePlayersAsync(
                                roomId,
                                ct);

                            var remainingPlayers = activePlayers
                            .Where(player => player.UserId != userId)
                            .ToArray();

                            membership.Leave(now);

                            if (remainingPlayers.Length == 0)
                            {
                                // nobody in the room close the room.
                                room.Close(now);

                                await _gameInviteRepository
                                .CancelPendingForRoomAsync(
                                    roomId,
                                    now,
                                    excludeInviteId: null,
                                    ct: ct);
                            }
                            else if (room.HostUserId == userId)
                            {
                                // remaining player owns the room.
                                room.TransferHost(
                                    remainingPlayers.Single().UserId);

                                await _gameInviteRepository.CancelPendingForRoomAsync(
                                    roomId,
                                    now,
                                    excludeInviteId: null,
                                    ct: ct
                                );
                            }

                            break;
                        }

                    default:
                        {
                            throw AppException.Conflict(
                            ErrorCodes.RoomNotJoinable,
                            "Cannot leave this room in its current state.");
                        }
                }

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

        // publish the game result only after the transactionp has successfully committed.
        if (gameEndedEvent is not null)
        {
            await _notifier.GameEndedAsync(
                gameEndedEvent,
                CancellationToken.None);
        }
    }


    // 6. FINISH GAME BY FORFEIT
    private async Task<GameSettlementResult> FinishGameByForfeitAsync(
        Room room,
        Guid resigningUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var game =
            await _gameRepository.GetActiveByRoomIdAsync(
                room.Id,
                cancellationToken);

        if (game is null || game.Status != GameStatus.Active)
        {
            throw new InvalidOperationException(
                "A playing room must have an active game.");
        }

        if (!game.IsPlayer(resigningUserId))
        {
            throw AppException.Forbidden(
                ErrorCodes.NotGamePlayer,
                "Only a game player can resign.");
        }

        game.Resign(
            resigningUserId,
            now);

        room.MarkFinished(now);


        return await _gameSettlementService.ApplyAsync(
            game,
            now,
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

    // 8. VALIDATE ROOM CREATION
    private static void ValidateCreateCommand(
        CreateRoomCommand command)
    {
        if (string.IsNullOrWhiteSpace(command.Name)
            || command.Name.Trim().Length > Room.MaxNameLength)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidRoomName,
                "Room name must contain 1 to 100 characters.");
        }

        if (!Enum.IsDefined(command.Visibility))
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidRoomVisibility,
                "Room visibility is invalid.");
        }

        if (command.Visibility == RoomVisibility.Private)
        {
            if (string.IsNullOrWhiteSpace(command.Password))
            {
                throw AppException.BadRequest(
                    ErrorCodes.RoomPasswordRequired,
                    "Private rooms require a password.");
            }

            if (command.Password.Length < MinPasswordLength
                || command.Password.Length > MaxPasswordLength)
            {
                throw AppException.BadRequest(
                    ErrorCodes.InvalidRoomPassword,
                    "Room password must contain 8 to 128 characters.");
            }
        }
        else if (!string.IsNullOrEmpty(command.Password))
        {
            throw AppException.BadRequest(
                ErrorCodes.RoomPasswordNotAllowed,
                "Public rooms cannot have a password.");
        }
    }
}
