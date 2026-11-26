namespace CloudBoardArena.Application.Common.Abstractions;

public interface IPlayerRepository
{
    Task<PlayerProfile> GetProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<PlayerStats> GetStatsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<PlayerRating> GetRatingAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task AddProfileAsync(
        PlayerProfile profile,
        CancellationToken cancellationToken = default);

    Task AddStatsAsync(
        PlayerStats stats,
        CancellationToken cancellationToken = default);

    Task AddRatingAsync(
        PlayerRating rating,
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<GameHistoryItemReadModel>>
        GetGameHistoryAsync(
            Guid userId,
            int skip,
            int take,
            CancellationToken cancellationToken = default,
            DateTimeOffset? from = null,
            DateTimeOffset? to = null);

    Task<long> CountGameHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default,
        DateTimeOffset? from = null,
        DateTimeOffset? to = null);


    Task<IReadOnlyList<LeaderboardEntryReadModel>>
        GetLeaderboardAsync(
            int skip,
            int take,
            CancellationToken cancellationToken = default);

    Task<long> CountLeaderboardAsync(
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<UserSearchReadModel>>
        SearchUsersAsync(
            string searchTerm,
            Guid? excludeUserId,
            int skip,
            int take,
            CancellationToken cancellationToken = default);

    Task<long> CountSearchUsersAsync(
        string searchTerm,
        Guid? excludeUserId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyDictionary<Guid, PlayerActivityReadModel>>
        GetPlayerActivitiesAsync(
            IReadOnlyCollection<Guid> userIds,
            CancellationToken cancellationToken = default);

    Task<long> CountOnlinePlayersAsync(
        IReadOnlyCollection<Guid> onlineUserIds,
        CancellationToken cancellationToken = default);
        

    Task<IReadOnlyList<OnlinePlayerReadModel>>
        GetOnlinePlayersAsync(
            IReadOnlyCollection<Guid> onlineUserIds,
            int skip,
            int take,
            CancellationToken cancellationToken = default
        );

    Task AddRatingHistoryAsync(
        PlayerRatingHistory history,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<RatingHistoryPointReadModel>>
        GetRatingHistoryAsync(
            Guid userId,
            DateTimeOffset? from,
            DateTimeOffset? to,
            int take,
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PeriodLeaderboardEntryReadModel>>
        GetPeriodLeaderboardAsync(
            DateTimeOffset from,
            DateTimeOffset to,
            int skip,
            int take,
            CancellationToken cancellationToken = default);

    Task<long> CountPeriodLeaderboardAsync(
        DateTimeOffset from,
        DateTimeOffset to,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PlayerAchievement>>
        GetAchievementsAsync(
            Guid userId,
            CancellationToken cancellationToken = default);

    Task AddAchievementAsync(
        PlayerAchievement achievement,
        CancellationToken cancellationToken = default);

    Task<PagedResult<RankedLeaderboardPlayerResult>>
        GetRankingsAsync(
            PageRequest page,
            DateTimeOffset cutoff,
            bool historical,
            string search,
            Guid viewerId,
            bool friendsOnly,
            bool mineOnly,
            CancellationToken cancellationToken = default);
}
