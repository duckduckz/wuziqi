namespace CloudBoardArena.Application.Players.Services;



public sealed class PlayerService : IPlayerService
{
    private readonly IPlayerRepository _playerRepository;
    private readonly IIdentityService _identityService;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IPresenceReader _presenceReader;
    private readonly ISocialRepository _socialRepository;


    public PlayerService(
        IPlayerRepository playerRepository,
        IIdentityService identityService,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IPresenceReader presenceReader,
        ISocialRepository socialRepository)
    {
        _playerRepository = playerRepository;
        _identityService = identityService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _presenceReader = presenceReader;
        _socialRepository = socialRepository;
    }


    public Task<PlayerProfileResult> GetMyProfileAsync(
        CancellationToken cancellationToken = default)
    {
        var userId = GetAuthenticatedUserId();

        return GetProfileAsync(
            userId,
            cancellationToken);
    }


    public async Task<PlayerProfileResult> GetProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var user = await FindRequiredUserAsync(
            userId,
            cancellationToken);


        await EnsureRegisteredPlayerAsync(
            userId,
            cancellationToken);


        var profile = await _playerRepository.GetProfileAsync(
            userId,
            cancellationToken);

        var stats = await _playerRepository.GetStatsAsync(
            userId,
            cancellationToken);

        var rating = await _playerRepository.GetRatingAsync(
            userId,
            cancellationToken);

        EnsurePlayerDataExists(profile, stats, rating);

        var isOwner = IsProfileOwner(userId);

        var activities =
            await _playerRepository.GetPlayerActivitiesAsync(
                new[] { userId },
                cancellationToken);

        activities.TryGetValue(userId, out var activity);

        var canExposeIds =
            activity is not null
            && CanExposeActivityIds(activity, userId);

        var presence = await _presenceReader.GetStatusAsync(
            userId,
            cancellationToken);

        return new PlayerProfileResult(
            userId,
            user.UserName,
            profile.DisplayName,
            profile.AvatarUrl,
            isOwner || profile.ShowBio
                ? profile.Bio
                : null,
            MapStats(userId, stats, rating),
            isOwner || profile.ShowJoinedDate
                ? profile.CreatedAt
                : null,
            profile.UpdatedAt)
        {
            IsInRoom = activity is not null,

            IsPlaying =
                activity?.ActiveGameId.HasValue == true,

            CurrentRoomId = canExposeIds
                ? activity.RoomId
                : null,

            CurrentGameId = canExposeIds
                ? activity.ActiveGameId
                : null,

            CurrentRoomStatus = canExposeIds
                ? activity.RoomStatus
                : null,

            PresenceStatus = presence.Status,

            CanViewMatchHistory =
                isOwner || profile.ShowMatchHistory,

            CanViewRatingHistory =
                isOwner || profile.ShowRatingHistory
        };
    }


    private async Task EnsureRegisteredPlayerAsync(
        Guid userId,
        CancellationToken ct)
    {
        var roles = await _identityService
            .GetRolesAsync(userId, ct);

        if (!roles.Contains(AppRoles.Player) &&
            !roles.Contains(AppRoles.Admin))
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player profile was not found.");
        }
    }



    public async Task<PlayerProfileResult> UpdateMyProfileAsync(
        UpdatePlayerProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var userId = GetAuthenticatedUserId();


        if (command.DisplayName is null
            && command.Bio is null
            && command.AvatarUrl is null)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "At least one profile field must be supplied.");
        }


        var profile = await _playerRepository.GetProfileAsync(
            userId,
            cancellationToken);

        if (profile is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player profile was not found.");
        }


        await EnsureRegisteredPlayerAsync(
            userId,
            cancellationToken);



        // in here null means keep existing value.
        profile.Update(
            command.DisplayName ?? profile.DisplayName,
            command.Bio ?? profile.Bio,
            command.AvatarUrl ?? profile.AvatarUrl,
            _timeProvider.GetUtcNow());


        await _unitOfWork.SaveChangesAsync(
            cancellationToken);


        return await GetProfileAsync(
            userId,
            cancellationToken);
    }


    public async Task<PlayerStatisticsResult> GetStatsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        await FindRequiredUserAsync(
            userId,
            cancellationToken);

        await EnsureRegisteredPlayerAsync(
            userId,
            cancellationToken);


        var stats = await _playerRepository.GetStatsAsync(
            userId,
            cancellationToken);

        var rating = await _playerRepository.GetRatingAsync(
            userId,
            cancellationToken);


        if (stats is null || rating is null)
        {
            throw new InvalidOperationException(
                "Player statistics or rating record is missing.");
        }


        return MapStats(
            userId,
            stats,
            rating);
    }


    public async Task<PagedResult<GameHistoryItemReadModel>>
        GetGameHistoryAsync(
            Guid userId,
            PageRequest page,
            CancellationToken cancellationToken = default,
            DateTimeOffset? from = null,
            DateTimeOffset? to = null)
    {
        ArgumentNullException.ThrowIfNull(page);

        if (from.HasValue &&
            to.HasValue &&
            from.Value >= to.Value)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "From must be earlier than To.");
        }

        await FindRequiredUserAsync(
            userId,
            cancellationToken);

        await EnsureRegisteredPlayerAsync(
            userId,
            cancellationToken);

        await EnsureHistoryVisibleAsync(
            userId,
            false,
            cancellationToken);

        // normalize timestamps for postgresql.
        var fromUtc = from?.ToUniversalTime();
        var toUtc = to?.ToUniversalTime();

        var totalCount =
            await _playerRepository.CountGameHistoryAsync(
                userId,
                cancellationToken,
                fromUtc,
                toUtc);

        var items =
            await _playerRepository.GetGameHistoryAsync(
                userId,
                page.Skip,
                page.Take,
                cancellationToken,
                fromUtc,
                toUtc);

        return new PagedResult<GameHistoryItemReadModel>(
            items,
            page.Page,
            page.PageSize,
            totalCount);
    }


    public async Task<PagedResult<LeaderboardPlayerResult>>
        GetLeaderboardAsync(
            PageRequest page,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(page);


        var totalCount =
            await _playerRepository.CountLeaderboardAsync(
                cancellationToken);

        var entries =
            await _playerRepository.GetLeaderboardAsync(
                page.Skip,
                page.Take,
                cancellationToken);


        var rankedEntries =
            entries.Select((entry, index) =>
                new LeaderboardPlayerResult(
                    page.Skip + index + 1,
                    entry.UserId,
                    entry.Username,
                    entry.DisplayName,
                    entry.AvatarUrl,
                    entry.Rating,
                    entry.GamesPlayed,
                    entry.Wins,
                    entry.Losses,
                    entry.Draws))
            .ToArray();


        return new PagedResult<LeaderboardPlayerResult>(
            rankedEntries,
            page.Page,
            page.PageSize,
            totalCount);
    }


    public async Task<PagedResult<UserSearchReadModel>>
        SearchUsersAsync(
            string searchTerm,
            PageRequest page,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var userId = GetAuthenticatedUserId();

        if (string.IsNullOrWhiteSpace(searchTerm))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Search term is required.");
        }

        var normalizedTerm = searchTerm.Trim();

        var totalCount =
            await _playerRepository.CountSearchUsersAsync(
                normalizedTerm,
                userId,
                cancellationToken);

        var items = await _playerRepository.SearchUsersAsync(
            normalizedTerm,
            userId,
            page.Skip,
            page.Take,
            cancellationToken);


        var activities =
            await _playerRepository.GetPlayerActivitiesAsync(
                items.Select(item => item.UserId).ToArray(),
                cancellationToken);

        var enrichedItems = items.Select(item =>
        {
            activities.TryGetValue(
                item.UserId,
                out var activity);

            var canExposeIds =
                activity is not null
                && CanExposeActivityIds(activity, item.UserId);

            return item with
            {
                IsInRoom = activity is not null,

                IsPlaying =
                    activity?.ActiveGameId.HasValue == true,

                CurrentRoomId = canExposeIds
                    ? activity.RoomId
                    : null,

                CurrentGameId = canExposeIds
                    ? activity.ActiveGameId
                    : null,

                CurrentRoomStatus = canExposeIds
                    ? activity.RoomStatus
                    : null
            };
        }).ToArray();

        return new PagedResult<UserSearchReadModel>(
            enrichedItems,
            page.Page,
            page.PageSize,
            totalCount);
    }

    private bool CanExposeActivityIds(
        PlayerActivityReadModel activity,
        Guid playerUserId)
    {

        if (_currentUser.IsAuthenticated
            && _currentUser.UserId == playerUserId)
        {
            return true;
        }


        return activity.RoomVisibility == RoomVisibility.Public
            && activity.AllowSpectators;
    }
    private Guid GetAuthenticatedUserId()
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
        if (userId == Guid.Empty)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player was not found.");
        }


        var user = await _identityService.FindByIdAsync(
            userId,
            cancellationToken);


        if (user is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player was not found.");
        }

        return user;
    }


    private static void EnsurePlayerDataExists(
        PlayerProfile profile,
        PlayerStats stats,
        PlayerRating rating)
    {
        if (profile is null || stats is null || rating is null)
        {
            // registration create all three records.
            throw new InvalidOperationException(
                "Player profile, statistics or rating record is missing.");
        }
    }


    private static PlayerStatisticsResult MapStats(
        Guid userId,
        PlayerStats stats,
        PlayerRating rating)
    {
        return new PlayerStatisticsResult(
            userId,
            rating.Rating,
            stats.GamesPlayed,
            stats.Wins,
            stats.Losses,
            stats.Draws,
            Math.Round(
                stats.GetWinRate() * 100,
                2));
    }

    public async Task<PagedResult<OnlinePlayerReadModel>>
        GetOnlinePlayersAsync(
            PageRequest page,
            bool friendsOnly,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var currentUserId = GetAuthenticatedUserId();

        var connectedIds =
            await _presenceReader.GetOnlineUserIdsAsync(
                cancellationToken);

        var onlineIds = connectedIds
            .Where(id => id != currentUserId)
            .Distinct()
            .ToArray();

        if (friendsOnly)
        {
            var friends = await _socialRepository.GetFriendsAsync(
                currentUserId,
                cancellationToken);

            var friendIds = friends
                .Select(friend => friend.UserId)
                .ToHashSet();

            onlineIds = onlineIds
                .Where(friendIds.Contains)
                .ToArray();
        }

        if (onlineIds.Length == 0)
        {
            return new PagedResult<OnlinePlayerReadModel>(
                Array.Empty<OnlinePlayerReadModel>(),
                page.Page,
                page.PageSize,
                0);
        }

        var totalCount =
            await _playerRepository.CountOnlinePlayersAsync(
                onlineIds,
                cancellationToken);

        var players =
            await _playerRepository.GetOnlinePlayersAsync(
                onlineIds,
                page.Skip,
                page.Take,
                cancellationToken);

        var statuses = await _presenceReader.GetStatusesAsync(
            players.Select(player => player.UserId),
            cancellationToken);

        var items = players.Select(player =>
        {
            statuses.TryGetValue(
                player.UserId,
                out var presence);

            return player with
            {
                PresenceStatus =
                    presence?.Status ?? PresenceStatus.Offline
            };
        }).ToArray();

        return new PagedResult<OnlinePlayerReadModel>(
            items,
            page.Page,
            page.PageSize,
            totalCount);
    }

    public async Task<IReadOnlyList<RatingHistoryPointReadModel>>
        GetRatingHistoryAsync(
            Guid userId,
            DateTimeOffset? from,
            DateTimeOffset? to,
            int take,
            CancellationToken cancellationToken = default)
    {
        await FindRequiredUserAsync(userId, cancellationToken);

        await EnsureRegisteredPlayerAsync(
            userId,
            cancellationToken);

        await EnsureHistoryVisibleAsync(
            userId,
            true,
            cancellationToken);

        if (take < 1 || take > 100)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidPagination,
                "Take must be between 1 and 100.");
        }

        if (from.HasValue && to.HasValue
            && from.Value >= to.Value)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "From must be earlier than To.");
        }

        return await _playerRepository.GetRatingHistoryAsync(
            userId,
            from,
            to,
            take,
            cancellationToken);
    }

    public async Task<PagedResult<PeriodLeaderboardPlayerResult>>
        GetPeriodLeaderboardAsync(
            string period,
            PageRequest page,
            CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        var now = _timeProvider.GetUtcNow();
        var today = now.UtcDateTime.Date;

        DateTimeOffset from;
        DateTimeOffset to;

        switch (period?.Trim().ToLowerInvariant())
        {
            case "week":
                {
                    // ISO-style week beginning on Monday.
                    var daysFromMonday =
                        ((int)today.DayOfWeek + 6) % 7;

                    from = new DateTimeOffset(
                        today.AddDays(-daysFromMonday),
                        TimeSpan.Zero);

                    to = from.AddDays(7);
                    break;
                }

            case "month":
                {
                    from = new DateTimeOffset(
                        today.Year,
                        today.Month,
                        1,
                        0,
                        0,
                        0,
                        TimeSpan.Zero);

                    to = from.AddMonths(1);
                    break;
                }

            case "year":
                {
                    from = new DateTimeOffset(
                        today.Year,
                        1,
                        1,
                        0,
                        0,
                        0,
                        TimeSpan.Zero);

                    to = from.AddYears(1);

                    break;
                }

            default:
                throw AppException.BadRequest(
                    ErrorCodes.ValidationFailed,
                    "Period must be 'week', 'month' or 'year'.");
        }

        var count =
            await _playerRepository.CountPeriodLeaderboardAsync(
                from,
                to,
                ct);

        var entries =
            await _playerRepository.GetPeriodLeaderboardAsync(
                from,
                to,
                page.Skip,
                page.Take,
                ct);

        var statuses = await _presenceReader
            .GetStatusesAsync(
                entries.Select(entry => entry.UserId),
                ct);

        var results = entries.Select((entry, index) =>
            new PeriodLeaderboardPlayerResult(
                page.Skip + index + 1,
                entry.UserId,
                entry.Username,
                entry.DisplayName,
                entry.AvatarUrl,
                entry.CurrentRating,
                entry.GamesPlayed,
                entry.Wins,
                entry.Losses,
                entry.Draws)
            {
                PresenceStatus = statuses.TryGetValue(
                    entry.UserId,
                    out var presence)
                    ? presence.Status
                    : PresenceStatus.Offline
            })
            .ToArray();

        return new PagedResult<PeriodLeaderboardPlayerResult>(
            results,
            page.Page,
            page.PageSize,
            count);
    }

    public async Task<IReadOnlyList<PlayerAchievement>>
        GetAchievementsAsync(
            Guid userId,
            CancellationToken ct = default)
    {
        await FindRequiredUserAsync(userId, ct);
        await EnsureRegisteredPlayerAsync(userId, ct);

        return await _playerRepository.GetAchievementsAsync(
            userId,
            ct);
    }

    private bool IsRegisteredViewer()
    {
        return _currentUser.IsAuthenticated
            && _currentUser.UserId != Guid.Empty
            && (
                _currentUser.IsInRole(AppRoles.Player)
                || _currentUser.IsInRole(AppRoles.Admin)
            );
    }


    public async Task<PagedResult<RankedLeaderboardPlayerResult>>
        GetRankingsAsync(
            PageRequest page,
            string search,
            bool friendsOnly,
            DateOnly? date,
            CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(page);

        search = search?.Trim() ?? string.Empty;

        if (search.Length > 100)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Search cannot exceed 100 characters.");
        }

        var isRegistered = IsRegisteredViewer();

        if (friendsOnly && !isRegistered)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Sign in to view your friends' rankings.");
        }

        var now = _timeProvider.GetUtcNow();

        var today = DateOnly.FromDateTime(
            now.UtcDateTime);

        if (date.HasValue && date.Value > today)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Ranking date cannot be in the future.");
        }

        var historical =
            date.HasValue && date.Value < today;

        var cutoff = historical
            ? new DateTimeOffset(
                date.Value
                    .AddDays(1)
                    .ToDateTime(TimeOnly.MinValue),
                TimeSpan.Zero)
            : now;

        var viewerId = isRegistered
            ? _currentUser.UserId
            : Guid.Empty;

        var result = await _playerRepository
            .GetRankingsAsync(
                page,
                cutoff,
                historical,
                search,
                viewerId,
                friendsOnly,
                false,
                cancellationToken);

        if (historical || result.Items.Count == 0)
        {
            return result;
        }

        // load presence for the current page.
        var statuses = await _presenceReader
            .GetStatusesAsync(
                result.Items.Select(item => item.UserId),
                cancellationToken);

        var items = result.Items
            .Select(item => item with
            {
                PresenceStatus =
                    statuses.TryGetValue(
                        item.UserId,
                        out var presence)
                        ? presence.Status
                        : PresenceStatus.Offline
            })
            .ToArray();

        return new PagedResult<RankedLeaderboardPlayerResult>(
            items,
            result.Page,
            result.PageSize,
            result.TotalCount);
    }


    public async Task<RankedLeaderboardPlayerResult>
        GetMyRankAsync(
            CancellationToken cancellationToken = default)
    {
        if (!IsRegisteredViewer())
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "A registered player account is required.");
        }

        var result = await _playerRepository
            .GetRankingsAsync(
                new PageRequest(1, 1),
                _timeProvider.GetUtcNow(),
                false,
                string.Empty,
                _currentUser.UserId,
                false,
                true,
                cancellationToken);

        return result.Items.FirstOrDefault();
    }

    private async Task EnsureHistoryVisibleAsync(
        Guid userId,
        bool ratingHistory,
        CancellationToken ct)
    {
        if (IsProfileOwner(userId))
        {
            return;
        }

        var profile = await _playerRepository
            .GetProfileAsync(userId, ct);

        if (profile is null)
        {
            throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player profile was not found.");
        }

        var visible = ratingHistory
            ? profile.ShowRatingHistory
            : profile.ShowMatchHistory;

        if (!visible)
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "This player's history is private.");
        }
    }

    private bool IsProfileOwner(Guid userId)
    {
        return _currentUser.IsAuthenticated
            && _currentUser.UserId == userId;
    }
}
