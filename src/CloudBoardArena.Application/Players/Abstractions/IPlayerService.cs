namespace CloudBoardArena.Application.Players.Abstractions;

public interface IPlayerService
{
    Task<PlayerProfileResult> GetMyProfileAsync(
        CancellationToken cancellationToken = default);

    Task<PlayerProfileResult> GetProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<PlayerProfileResult> UpdateMyProfileAsync(
        UpdatePlayerProfileCommand command,
        CancellationToken cancellationToken = default);


    Task<PlayerStatisticsResult> GetStatsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task<PagedResult<GameHistoryItemReadModel>>
        GetGameHistoryAsync(
            Guid userId,
            PageRequest page,
            CancellationToken cancellationToken = default,
            DateTimeOffset? from = null,
            DateTimeOffset? to = null);


    Task<PagedResult<LeaderboardPlayerResult>>
        GetLeaderboardAsync(
            PageRequest page,
            CancellationToken cancellationToken = default);


    Task<PagedResult<UserSearchReadModel>>
        SearchUsersAsync(
            string searchTerm,
            PageRequest page,
            CancellationToken cancellationToken = default);

    Task<PagedResult<OnlinePlayerReadModel>>
        GetOnlinePlayersAsync(
            PageRequest page,
            bool friendsOnly,
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<RatingHistoryPointReadModel>>
        GetRatingHistoryAsync(
            Guid userId,
            DateTimeOffset? from,
            DateTimeOffset? to,
            int take,
            CancellationToken cancellationToken = default);

    Task<PagedResult<PeriodLeaderboardPlayerResult>>
        GetPeriodLeaderboardAsync(
            string period,
            PageRequest page,
            CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PlayerAchievement>>
        GetAchievementsAsync(
            Guid userId,
            CancellationToken cancellationToken = default);

    Task<PagedResult<RankedLeaderboardPlayerResult>>
        GetRankingsAsync(
            PageRequest page,
            string search,
            bool friendsOnly,
            DateOnly? date,
            CancellationToken cancellationToken = default);

    Task<RankedLeaderboardPlayerResult>
        GetMyRankAsync(
            CancellationToken cancellationToken = default);
}
