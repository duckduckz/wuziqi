namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class PlayerRepository : IPlayerRepository
{
    private readonly ApplicationDbContext _dbContext;

    public PlayerRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<PlayerProfile?> GetProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.PlayerProfiles
            .SingleOrDefaultAsync(
                profile => profile.UserId == userId,
                cancellationToken);
    }


    public async Task<PlayerStats?> GetStatsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.PlayerStats
            .SingleOrDefaultAsync(
                stats => stats.UserId == userId,
                cancellationToken);
    }


    public async Task<PlayerRating?> GetRatingAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.PlayerRatings
            .SingleOrDefaultAsync(
                rating => rating.UserId == userId,
                cancellationToken);
    }


    public async Task AddProfileAsync(
        PlayerProfile profile,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.PlayerProfiles.AddAsync(
            profile,
            cancellationToken);
    }


    public async Task AddStatsAsync(
        PlayerStats stats,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.PlayerStats.AddAsync(
            stats,
            cancellationToken);
    }


    public async Task AddRatingAsync(
        PlayerRating rating,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.PlayerRatings.AddAsync(
            rating,
            cancellationToken);
    }

    public async Task AddRatingHistoryAsync(
        PlayerRatingHistory history,
        CancellationToken ct = default)
    {
        await _dbContext.PlayerRatingHistories.AddAsync(
            history,
            ct);
    }

    public async Task<IReadOnlyList<RatingHistoryPointReadModel>>
        GetRatingHistoryAsync(
            Guid userId,
            DateTimeOffset? from,
            DateTimeOffset? to,
            int take,
            CancellationToken ct = default)
    {
        var query = _dbContext.PlayerRatingHistories
            .AsNoTracking()
            .Where(x => x.UserId == userId);

        if (from.HasValue)
        {
            query = query.Where(x =>
                x.ChangedAt >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(x =>
                x.ChangedAt < to.Value);
        }

        var recent = await query
            .OrderByDescending(x => x.ChangedAt)
            .ThenByDescending(x => x.Id)
            .Take(take)
            .Select(x => new RatingHistoryPointReadModel(
                x.GameId,
                x.OldRating,
                x.NewRating,
                x.NewRating - x.OldRating,
                x.ChangedAt))
            .ToListAsync(ct);

        recent.Reverse();

        return recent;
    }


    public async Task<IReadOnlyList<GameHistoryItemReadModel>>
        GetGameHistoryAsync(
            Guid userId,
            int skip,
            int take,
            CancellationToken cancellationToken = default,
            DateTimeOffset? from = null,
            DateTimeOffset? to = null)
    {
        var games = BuildGameHistoryQuery(
                userId,
                from,
                to)
            .Select(game => new
            {
                game.Id,
                game.RoomId,
                game.BlackPlayerId,
                game.Result,
                game.WinnerUserId,
                game.LastMoveNumber,
                game.StartedAt,
                game.FinishedAt,

                OpponentUserId =
                    game.BlackPlayerId == userId
                        ? game.WhitePlayerId
                        : game.BlackPlayerId
            });

        var query =
            from game in games

            join user in _dbContext.Users.AsNoTracking()
                on game.OpponentUserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on game.OpponentUserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby game.FinishedAt descending,
                game.Id descending

            select new GameHistoryItemReadModel(
                game.Id,
                game.RoomId,
                game.OpponentUserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                game.BlackPlayerId == userId,
                game.Result,
                game.WinnerUserId,
                game.LastMoveNumber,
                game.StartedAt,
                game.FinishedAt)
            {
                OpponentAvatarUrl =
                    profile == null
                        ? null
                        : profile.AvatarUrl,

                IsPublicReplay = _dbContext.Rooms.Any(room =>
                    room.Id == game.RoomId
                    && room.Visibility == RoomVisibility.Public
                    && room.AllowSpectators)
            };

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    public async Task<long> CountGameHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default,
        DateTimeOffset? from = null,
        DateTimeOffset? to = null)
    {
        return await BuildGameHistoryQuery(
                userId,
                from,
                to)
            .LongCountAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<LeaderboardEntryReadModel>>
        GetLeaderboardAsync(
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        var query =
            from rating in _dbContext.PlayerRatings.AsNoTracking()

            join stats in _dbContext.PlayerStats.AsNoTracking()
                on rating.UserId equals stats.UserId

            join user in _dbContext.Users
                .AsNoTracking()
                .Where(user => user.DeletedAt == null)
                on rating.UserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on rating.UserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby rating.Rating descending,
                stats.Wins descending,
                rating.UserId ascending

            select new LeaderboardEntryReadModel(
                rating.UserId,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                rating.Rating,
                stats.GamesPlayed,
                stats.Wins,
                stats.Losses,
                stats.Draws);

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }

    public async Task<long> CountLeaderboardAsync(CancellationToken cancellationToken = default)
    {
        var query =
            from rating in _dbContext.PlayerRatings.AsNoTracking()
            join stats in _dbContext.PlayerStats.AsNoTracking() on rating.UserId equals stats.UserId
            join user in _dbContext.Users
                .AsNoTracking()
                .Where(user => user.DeletedAt == null)
                on rating.UserId equals user.Id

            select rating.UserId;

        return await query.LongCountAsync(cancellationToken);
    }


    public async Task<IReadOnlyList<UserSearchReadModel>>
        SearchUsersAsync(
            string searchTerm,
            Guid? excludeUserId,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        var users = BuildUserSearchQuery(
            searchTerm,
            excludeUserId);


        var query =
            from user in users

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on user.Id equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            join rating in _dbContext.PlayerRatings.AsNoTracking()
                on user.Id equals rating.UserId
                into ratingJoin

            from rating in ratingJoin.DefaultIfEmpty()

            orderby user.UserName, user.Id

            select new UserSearchReadModel(
                user.Id,
                user.UserName ?? string.Empty,
                profile == null ? null : profile.DisplayName,
                profile == null ? null : profile.AvatarUrl,
                rating == null ? null : rating.Rating);


        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }

    public async Task<long> CountSearchUsersAsync(
        string searchTerm,
        Guid? excludeUserId,
        CancellationToken cancellationToken = default)
    {
        return await BuildUserSearchQuery(
                searchTerm,
                excludeUserId)
            .LongCountAsync(cancellationToken);
    }

    private IQueryable<ApplicationUser> BuildUserSearchQuery(
        string searchTerm,
        Guid? excludeUserId)
    {
        if (string.IsNullOrWhiteSpace(searchTerm))
        {
            return _dbContext.Users
                .AsNoTracking()
                .Where(user => user.DeletedAt == null)
                .Where(user => false);
        }


        var escapedTerm = searchTerm.Trim()
            .Replace(@"\", @"\\")
            .Replace("%", @"\%")
            .Replace("_", @"\_");

        var pattern = $"%{escapedTerm}%";


        return _dbContext.Users
            .AsNoTracking()
            .Where(user =>
                (!excludeUserId.HasValue
                    || user.Id != excludeUserId.Value)
                &&
                (
                    !excludeUserId.HasValue
                    || !_dbContext.UserBlocks.Any(block =>
                        (
                            block.BlockerUserId == excludeUserId.Value
                            && block.BlockedUserId == user.Id
                        )
                        ||
                        (
                            block.BlockerUserId == user.Id
                            && block.BlockedUserId == excludeUserId.Value
                        ))
                )
                &&
                (
                    (
                        user.UserName != null
                        && EF.Functions.ILike(
                            user.UserName,
                            pattern,
                            @"\")
                    )
                    ||
                    _dbContext.PlayerProfiles.Any(profile =>
                        profile.UserId == user.Id
                        && profile.DisplayName != null
                        && EF.Functions.ILike(
                            profile.DisplayName,
                            pattern,
                            @"\"))
                ));
    }


    public async Task<IReadOnlyDictionary<Guid, PlayerActivityReadModel>>
        GetPlayerActivitiesAsync(
            IReadOnlyCollection<Guid> userIds,
            CancellationToken cancellationToken = default)
    {
        if (userIds.Count == 0)
        {
            return new Dictionary<Guid, PlayerActivityReadModel>();
        }

        var ids = userIds.Distinct().ToArray();

        var activities = await (
            from membership in _dbContext.RoomPlayers.AsNoTracking()

            join room in _dbContext.Rooms.AsNoTracking()
                on membership.RoomId equals room.Id

            where membership.LeftAt == null
                && ids.Contains(membership.UserId)

            select new PlayerActivityReadModel(
                membership.UserId,
                room.Id,
                room.Status,
                room.Visibility,
                room.AllowSpectators,

                room.Status == RoomStatus.Playing
                    ? _dbContext.Games
                        .AsNoTracking()
                        .Where(game =>
                            game.RoomId == room.Id &&
                            game.Status == GameStatus.Active)
                        .Select(game => (Guid?)game.Id)
                        .FirstOrDefault()
                    : null
            )
        ).ToListAsync(cancellationToken);

        return activities.ToDictionary(
            activity => activity.UserId,
            activity => activity);
    }


    public Task<long> CountOnlinePlayersAsync(
        IReadOnlyCollection<Guid> onlineUserIds,
        CancellationToken cancellationToken = default)
    {
        var ids = onlineUserIds.ToArray();

        return _dbContext.Users
            .AsNoTracking()
            .LongCountAsync(
                user => ids.Contains(user.Id)
                && user.DeletedAt == null);
    }


    public async Task<IReadOnlyList<OnlinePlayerReadModel>>
        GetOnlinePlayersAsync(
            IReadOnlyCollection<Guid> onlineUserIds,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        var ids = onlineUserIds.ToArray();

        var query =
            from user in _dbContext.Users.AsNoTracking()

            where ids.Contains(user.Id) && user.DeletedAt == null

            join profile in
                _dbContext.PlayerProfiles.AsNoTracking()
                on user.Id equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby user.UserName, user.Id

            select new OnlinePlayerReadModel(
                user.Id,

                user.UserName ?? string.Empty,

                profile == null ||
                profile.DisplayName == null ||
                profile.DisplayName.Trim() == string.Empty
                    ? user.UserName ?? "Anonymous"
                    : profile.DisplayName,

                profile == null
                    ? string.Empty
                    : profile.AvatarUrl ?? string.Empty)
            {
                IsGuest = (
                    from userRole in _dbContext.UserRoles

                    join role in _dbContext.Roles
                        on userRole.RoleId equals role.Id

                    where userRole.UserId == user.Id
                          && role.Name == AppRoles.Guest

                    select userRole
                ).Any()
            };

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }


    public async Task<IReadOnlyList<PeriodLeaderboardEntryReadModel>>
        GetPeriodLeaderboardAsync(
            DateTimeOffset from,
            DateTimeOffset to,
            int skip,
            int take,
            CancellationToken ct = default)
    {
        var finished = _dbContext.Games
            .AsNoTracking()
            .Where(game =>
                !game.IsCasual
                && game.FinishedAt >= from
                && game.FinishedAt < to);

        // One row per black player's completed match.
        var black = finished.Select(game => new
        {
            UserId = game.BlackPlayerId,
            Wins = game.WinnerUserId == game.BlackPlayerId
                ? 1 : 0,
            Losses = game.WinnerUserId == game.WhitePlayerId
                ? 1 : 0,
            Draws = game.Result == GameResult.Draw
                ? 1 : 0
        });

        // One row per white player's completed match.
        var white = finished.Select(game => new
        {
            UserId = game.WhitePlayerId,
            Wins = game.WinnerUserId == game.WhitePlayerId
                ? 1 : 0,
            Losses = game.WinnerUserId == game.BlackPlayerId
                ? 1 : 0,
            Draws = game.Result == GameResult.Draw
                ? 1 : 0
        });

        var combined = black.Concat(white);

        // Aggregate all games played by each user in this period.
        var totals = combined
            .GroupBy(x => x.UserId)
            .Select(group => new
            {
                UserId = group.Key,
                Wins = group.Sum(x => x.Wins),
                Losses = group.Sum(x => x.Losses),
                Draws = group.Sum(x => x.Draws)
            });

        var query =
            from total in totals

            join rating in _dbContext.PlayerRatings.AsNoTracking()
                on total.UserId equals rating.UserId

            join user in _dbContext.Users
                .AsNoTracking()
                .Where(user => user.DeletedAt == null)
                on total.UserId equals user.Id

            join profile in _dbContext.PlayerProfiles.AsNoTracking()
                on total.UserId equals profile.UserId
                into profileJoin

            from profile in profileJoin.DefaultIfEmpty()

            orderby total.Wins descending,
                total.Draws descending,
                total.Losses ascending,
                rating.Rating descending,
                total.UserId

            select new PeriodLeaderboardEntryReadModel(
                total.UserId,
                user.UserName ?? string.Empty,
                profile == null
                    ? string.Empty
                    : profile.DisplayName,
                profile == null
                    ? string.Empty
                    : profile.AvatarUrl,
                rating.Rating,
                total.Wins + total.Losses + total.Draws,
                total.Wins,
                total.Losses,
                total.Draws);

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(ct);
    }

    public async Task<long> CountPeriodLeaderboardAsync(
        DateTimeOffset from,
        DateTimeOffset to,
        CancellationToken ct = default)
    {
        var finished = _dbContext.Games
            .AsNoTracking()
            .Where(game =>
                !game.IsCasual
                && game.FinishedAt >= from
                && game.FinishedAt < to);

        var black = finished.Select(
            game => game.BlackPlayerId);

        var white = finished.Select(
            game => game.WhitePlayerId);

        return await black
            .Concat(white)
            .Distinct()
            .Where(userId =>
                _dbContext.PlayerRatings.Any(
                    rating => rating.UserId == userId)
                    && _dbContext.Users.Any(
                        user =>
                            user.Id == userId
                            && user.DeletedAt == null)
                    )
            .LongCountAsync(ct);
    }

    public async Task<IReadOnlyList<PlayerAchievement>>
        GetAchievementsAsync(
            Guid userId,
            CancellationToken ct = default)
    {
        return await _dbContext.PlayerAchievements
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .OrderBy(x => x.UnlockedAt)
            .ToListAsync(ct);
    }

    public async Task AddAchievementAsync(
        PlayerAchievement achievement,
        CancellationToken ct = default)
    {
        await _dbContext.PlayerAchievements.AddAsync(
            achievement,
            ct);
    }

    private IQueryable<Game> BuildGameHistoryQuery(
        Guid userId,
        DateTimeOffset? from,
        DateTimeOffset? to)
    {
        var query = _dbContext.Games
            .AsNoTracking()
            .Where(game =>
                (
                    game.BlackPlayerId == userId ||
                    game.WhitePlayerId == userId
                )
                && game.FinishedAt != null
                && !game.IsCasual);

        if (from.HasValue)
        {
            query = query.Where(game =>
                game.FinishedAt >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(game =>
                game.FinishedAt < to.Value);
        }

        return query;
    }

    public async Task<PagedResult<RankedLeaderboardPlayerResult>>
        GetRankingsAsync(
            PageRequest page,
            DateTimeOffset cutoff,
            bool historical,
            string search,
            Guid viewerId,
            bool friendsOnly,
            bool mineOnly,
            CancellationToken cancellationToken = default)
    {
        var trendFrom = cutoff.AddDays(-30);

        var rows = await _dbContext.Database
            .SqlQuery<LeaderboardQueryRow>(
                $"""
            WITH completed_games AS (
                SELECT
                    g."BlackPlayerId",
                    g."WhitePlayerId",
                    g."WinnerUserId",
                    g."Result"
                FROM "Games" g
                WHERE {historical}
                    AND g."IsCasual" = FALSE
                    AND g."FinishedAt" < {cutoff}
                    AND g."Result" IS NOT NULL
            ),
            player_games AS (
                SELECT
                    "BlackPlayerId" AS "UserId",
                    "WinnerUserId",
                    "Result"
                FROM completed_games

                UNION ALL

                SELECT
                    "WhitePlayerId" AS "UserId",
                    "WinnerUserId",
                    "Result"
                FROM completed_games
            ),
            historical_stats AS (
                SELECT
                    "UserId",
                    COUNT(*)::integer AS "GamesPlayed",
                    (
                        COUNT(*) FILTER (
                            WHERE "WinnerUserId" = "UserId"
                        )
                    )::integer AS "Wins",
                    (
                        COUNT(*) FILTER (
                            WHERE "WinnerUserId" IS NOT NULL
                                AND "WinnerUserId" <> "UserId"
                        )
                    )::integer AS "Losses",
                    (
                        COUNT(*) FILTER (
                            WHERE "Result" = {(int)GameResult.Draw}
                        )
                    )::integer AS "Draws"
                FROM player_games
                GROUP BY "UserId"
            ),
            rating_trends AS (
                SELECT
                    h."UserId",
                    SUM(
                        h."NewRating" - h."OldRating"
                    )::integer AS "RatingChange"
                FROM "PlayerRatingHistories" h
                WHERE h."ChangedAt" >= {trendFrom}
                    AND h."ChangedAt" < {cutoff}
                GROUP BY h."UserId"
            ),
            standings AS (
                SELECT
                    u."Id" AS "UserId",
                    COALESCE(u."UserName", '') AS "Username",
                    COALESCE(
                        NULLIF(p."DisplayName", ''),
                        u."UserName",
                        ''
                    ) AS "DisplayName",
                    p."AvatarUrl",
                    CASE
                        WHEN {historical}
                        THEN COALESCE(
                            previous_rating."NewRating",
                            next_rating."OldRating",
                            CASE
                                WHEN r."UpdatedAt" < {cutoff}
                                THEN r."Rating"
                                ELSE {PlayerRating.DefaultInitialRating}
                            END
                        )
                        ELSE r."Rating"
                    END AS "Rating",
                    CASE
                        WHEN {historical}
                        THEN COALESCE(hs."GamesPlayed", 0)
                        ELSE s."GamesPlayed"
                    END AS "GamesPlayed",
                    CASE
                        WHEN {historical}
                        THEN COALESCE(hs."Wins", 0)
                        ELSE s."Wins"
                    END AS "Wins",
                    CASE
                        WHEN {historical}
                        THEN COALESCE(hs."Losses", 0)
                        ELSE s."Losses"
                    END AS "Losses",
                    CASE
                        WHEN {historical}
                        THEN COALESCE(hs."Draws", 0)
                        ELSE s."Draws"
                    END AS "Draws",
                    COALESCE(
                        rt."RatingChange",
                        0
                    ) AS "RatingChange"
                FROM "PlayerRatings" r

                INNER JOIN "PlayerStats" s
                    ON s."UserId" = r."UserId"

                INNER JOIN "AspNetUsers" u
                    ON u."Id" = r."UserId"

                INNER JOIN "PlayerProfiles" p
                    ON p."UserId" = r."UserId"

                LEFT JOIN historical_stats hs
                    ON hs."UserId" = r."UserId"

                LEFT JOIN rating_trends rt
                    ON rt."UserId" = r."UserId"

                LEFT JOIN LATERAL (
                    SELECT h."NewRating"
                    FROM "PlayerRatingHistories" h
                    WHERE {historical}
                        AND h."UserId" = r."UserId"
                        AND h."ChangedAt" < {cutoff}
                    ORDER BY
                        h."ChangedAt" DESC,
                        h."Id" DESC
                    LIMIT 1
                ) previous_rating ON TRUE

                LEFT JOIN LATERAL (
                    SELECT h."OldRating"
                    FROM "PlayerRatingHistories" h
                    WHERE {historical}
                        AND h."UserId" = r."UserId"
                        AND h."ChangedAt" >= {cutoff}
                    ORDER BY
                        h."ChangedAt" ASC,
                        h."Id" ASC
                    LIMIT 1
                ) next_rating ON TRUE

                WHERE p."CreatedAt" < {cutoff}
                    AND u."DeletedAt" IS NULL
            ),
            ranked AS (
                SELECT
                    standings.*,
                    (
                        ROW_NUMBER() OVER (
                            ORDER BY
                                "Rating" DESC,
                                "Wins" DESC,
                                "UserId" ASC
                        )
                    )::integer AS "Position"
                FROM standings
            ),
            filtered AS (
                SELECT ranked.*
                FROM ranked
                WHERE (
                    {search} = ''
                    OR STRPOS(
                        LOWER("Username"),
                        LOWER({search})
                    ) > 0
                    OR STRPOS(
                        LOWER("DisplayName"),
                        LOWER({search})
                    ) > 0
                )
                AND (
                    NOT {friendsOnly}
                    OR EXISTS (
                        SELECT 1
                        FROM "Friendships" f
                        WHERE (
                            f."UserAId" = {viewerId}
                            AND f."UserBId" = ranked."UserId"
                        )
                        OR (
                            f."UserBId" = {viewerId}
                            AND f."UserAId" = ranked."UserId"
                        )
                    )
                )
                AND (
                    NOT {mineOnly}
                    OR ranked."UserId" = {viewerId}
                )
            ),
            page_rows AS (
                SELECT *
                FROM filtered
                ORDER BY "Position"
                LIMIT {page.Take}
                OFFSET {page.Skip}
            ),
            metadata AS (
                SELECT COUNT(*) AS "TotalCount"
                FROM filtered
            )
            SELECT
                page_rows."Position",
                page_rows."UserId",
                page_rows."Username",
                page_rows."DisplayName",
                page_rows."AvatarUrl",
                page_rows."Rating",
                page_rows."GamesPlayed",
                page_rows."Wins",
                page_rows."Losses",
                page_rows."Draws",
                page_rows."RatingChange",
                metadata."TotalCount"
            FROM metadata
            LEFT JOIN page_rows ON TRUE
            ORDER BY page_rows."Position"
            """)
            .ToListAsync(cancellationToken);

        var totalCount = rows.FirstOrDefault()?.TotalCount ?? 0;

        var items = rows
            .Where(row => row.UserId.HasValue)
            .Select(row => new RankedLeaderboardPlayerResult(
                row.Position.GetValueOrDefault(),
                row.UserId.GetValueOrDefault(),
                row.Username ?? string.Empty,
                row.DisplayName ?? string.Empty,
                row.AvatarUrl ?? string.Empty,
                row.Rating.GetValueOrDefault(),
                row.GamesPlayed.GetValueOrDefault(),
                row.Wins.GetValueOrDefault(),
                row.Losses.GetValueOrDefault(),
                row.Draws.GetValueOrDefault(),
                row.RatingChange.GetValueOrDefault()))
            .ToArray();

        return new PagedResult<RankedLeaderboardPlayerResult>(
            items,
            page.Page,
            page.PageSize,
            totalCount);
    }



}
