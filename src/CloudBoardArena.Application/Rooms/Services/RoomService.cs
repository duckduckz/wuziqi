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

    public RoomService(
        IRoomRepository roomRepository,
        IGameRepository gameRepository,
        IPlayerRepository playerRepository,
        IIdentityService identityService,
        IRoomPasswordService passwordService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _roomRepository = roomRepository;
        _gameRepository = gameRepository;
        _playerRepository = playerRepository;
        _identityService = identityService;
        _passwordService = passwordService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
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

        return new PagedResult<RoomListItemReadModel>(
            items,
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
            await _gameRepository.GetByRoomIdAsync(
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
            room.ClosedAt);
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

        // dont store raw room password.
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
                // keep consistent locking order, user membership first, then room.
                await _roomRepository.LockUserMembershipAsync(
                    userId,
                    ct);

                await _roomRepository.LockRoomAsync(
                    roomId,
                    ct);

                var room =
                    await _roomRepository.GetForJoinAsync(
                        roomId,
                        ct);

                if (room is null)
                {
                    throw AppException.NotFound(
                        ErrorCodes.RoomNotFound,
                        "Room was not found.");
                }

                // current player may not join twice.
                if (await _roomRepository.IsUserInRoomAsync(
                        roomId,
                        userId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.AlreadyInRoom,
                        "You are already in this room.");
                }

                //  player may occupy only one active room seat across the platform.
                if (await _roomRepository.HasActiveRoomAsync(
                        userId,
                        ct))
                {
                    throw AppException.Conflict(
                        ErrorCodes.AlreadyInRoom,
                        "Leave your current room before joining another.");
                }

                var players =
                    await _roomRepository.GetActivePlayersAsync(
                        roomId,
                        ct);

                // check capacity before room status so a full room returns ROOM_FULL.
                if (players.Count >= MaxPlayers)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomFull,
                        "This room is already full.");
                }

                if (!room.CanJoin())
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "This room is not accepting players.");
                }

                // a valid waiting room contains exactly its host before the guest joins.
                if (players.Count != 1
                    || players[0].UserId != room.HostUserId)
                {
                    throw AppException.Conflict(
                        ErrorCodes.RoomNotJoinable,
                        "This room is not ready for another player.");
                }

                // check password for private rooms.
                if (room.PasswordHash is not null)
                {
                    if (!_passwordService.VerifyPassword(
                            room.PasswordHash,
                            command.Password))
                    {
                        throw AppException.BadRequest(
                            ErrorCodes.InvalidRoomPassword,
                            "Room password is incorrect.");
                    }
                }

                var now = _timeProvider.GetUtcNow();

                // add the joining player.
                var guestMembership = new RoomPlayer(
                    Guid.NewGuid(),
                    roomId,
                    userId,
                    now);

                await _roomRepository.AddPlayerAsync(
                    guestMembership,
                    ct);

                // two-player Gomoku room starts its game immediately when the guest joins.
                // Host  = Black; Guest = White
                var game = new Game(
                    Guid.NewGuid(),
                    roomId,
                    room.HostUserId,
                    userId,
                    now);

                await _gameRepository.AddAsync(
                    game,
                    ct);

                room.MarkPlaying(now);

                // save RoomPlayer, Game, and Room status together in the same transaction.
                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);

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

        await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                await _roomRepository.LockUserMembershipAsync(
                    userId,
                    ct);

                await _roomRepository.LockRoomAsync(
                    roomId,
                    ct);

                var room =
                    await _roomRepository.GetByIdAsync(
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
                            // there should only be the host in a valid waiting room.
                            if (room.HostUserId != userId)
                            {
                                throw AppException.Conflict(
                                    ErrorCodes.RoomNotJoinable,
                                    "Only the host may leave a waiting room.");
                            }

                            membership.Leave(now);
                            room.Close(now);

                            break;
                        }

                    case RoomStatus.Playing:
                        {
                            // leaving an active game counts as a forfeit.
                            await FinishGameByForfeitAsync(
                                room,
                                userId,
                                now,
                                ct);

                            membership.Leave(now);

                            break;
                        }

                    case RoomStatus.Finished:
                        {
                            var activeCount =
                                await _roomRepository.GetActivePlayerCountAsync(
                                    roomId,
                                    ct);

                            membership.Leave(now);

                            // when the last active player leaves, the room becomes Closed.
                            if (activeCount == 1)
                            {
                                room.Close(now);
                            }

                            break;
                        }

                    default:
                        throw AppException.Conflict(
                            ErrorCodes.RoomNotJoinable,
                            "Cannot leave a room in its current state.");
                }

                await _unitOfWork.SaveChangesAsync(ct);
            },
            cancellationToken);
    }

    // 6. FINISH GAME BY FORFEIT
    private async Task FinishGameByForfeitAsync(
        Room room,
        Guid resigningUserId,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var game =
            await _gameRepository.GetByRoomIdAsync(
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

        // load player statistics.
        var blackStats =
            await _playerRepository.GetStatsAsync(
                game.BlackPlayerId,
                cancellationToken);

        var whiteStats =
            await _playerRepository.GetStatsAsync(
                game.WhitePlayerId,
                cancellationToken);

        // load current Elo ratings.
        var blackRating =
            await _playerRepository.GetRatingAsync(
                game.BlackPlayerId,
                cancellationToken);

        var whiteRating =
            await _playerRepository.GetRatingAsync(
                game.WhitePlayerId,
                cancellationToken);

        if (blackStats is null
            || whiteStats is null
            || blackRating is null
            || whiteRating is null)
        {
            throw new InvalidOperationException(
                "Game player statistics or ratings are missing.");
        }

        // if White resigns, black wins. if Black resigns, white wins.
        var blackWon =
            resigningUserId == game.WhitePlayerId;

        var ratingChange =
            EloCalculator.Calculate(
                blackRating.Rating,
                whiteRating.Rating,
                blackWon
                    ? EloOutcome.PlayerAWin
                    : EloOutcome.PlayerBWin);

        // update the Domain entities.
        game.Resign(
            resigningUserId,
            now);

        room.MarkFinished(now);

        if (blackWon)
        {
            blackStats.RecordWin(now);
            whiteStats.RecordLoss(now);
        }
        else
        {
            blackStats.RecordLoss(now);
            whiteStats.RecordWin(now);
        }

        // persist the new Elo ratings.
        blackRating.ApplyRating(
            ratingChange.PlayerANewRating,
            now);

        whiteRating.ApplyRating(
            ratingChange.PlayerBNewRating,
            now);

        // calling LeaveRoomAsync method saves all tracked changes in one transaction.
    }

    // 7. HELPER: AUTHENTICATED USER ID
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

    // 8. HELPER: VALIDATE ROOM CREATION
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
