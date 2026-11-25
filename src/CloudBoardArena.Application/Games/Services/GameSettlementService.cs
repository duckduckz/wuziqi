namespace CloudBoardArena.Application.Games.Services;

public sealed class GameSettlementService
    : IGameSettlementService
{
    private readonly IPlayerRepository _playerRepository;

    public GameSettlementService(
        IPlayerRepository playerRepository)
    {
        _playerRepository = playerRepository;
    }

    public async Task<GameSettlementResult> ApplyAsync(
        Game finishedGame,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(finishedGame);

        // this service can settle only a completed game.
        if (finishedGame.Status != GameStatus.Finished
            || finishedGame.Result is null)
        {
            throw new InvalidOperationException(
                "Only finished games can be settled.");
        }

        if (finishedGame.IsCasual)
        {
            return new GameSettlementResult(
                BlackPlayer: null,
                WhitePlayer: null);
        }

        var blackStats =
            await _playerRepository.GetStatsAsync(
                finishedGame.BlackPlayerId,
                cancellationToken);

        var whiteStats =
            await _playerRepository.GetStatsAsync(
                finishedGame.WhitePlayerId,
                cancellationToken);

        var blackRating =
            await _playerRepository.GetRatingAsync(
                finishedGame.BlackPlayerId,
                cancellationToken);

        var whiteRating =
            await _playerRepository.GetRatingAsync(
                finishedGame.WhitePlayerId,
                cancellationToken);

        if (blackStats is null
            || whiteStats is null
            || blackRating is null
            || whiteRating is null)
        {
            throw new InvalidOperationException(
                "Player statistics or Elo ratings are missing.");
        }

        EloOutcome outcome;

        if (finishedGame.Result == GameResult.Draw)
        {
            // both players receive one draw.
            blackStats.RecordDraw(now);
            whiteStats.RecordDraw(now);

            outcome = EloOutcome.Draw;
        }
        else if (
            finishedGame.WinnerUserId
                == finishedGame.BlackPlayerId)
        {
            // black wins either normally or by forfeit.
            blackStats.RecordWin(now);
            whiteStats.RecordLoss(now);

            outcome = EloOutcome.PlayerAWin;
        }
        else if (
            finishedGame.WinnerUserId
                == finishedGame.WhitePlayerId)
        {
            // white wins either normally or by forfeit.
            blackStats.RecordLoss(now);
            whiteStats.RecordWin(now);

            outcome = EloOutcome.PlayerBWin;
        }
        else
        {
            throw new InvalidOperationException(
                "Finished game has an invalid winner.");
        }

        var change = EloCalculator.Calculate(
            blackRating.Rating,
            whiteRating.Rating,
            outcome);

        blackRating.ApplyRating(
            change.PlayerANewRating,
            now);

        whiteRating.ApplyRating(
            change.PlayerBNewRating,
            now);

        // save a permanent rating snapshot for both players.
        await _playerRepository.AddRatingHistoryAsync(
            new PlayerRatingHistory(
                Guid.NewGuid(),
                finishedGame.BlackPlayerId,
                finishedGame.Id,
                change.PlayerAOldRating,
                change.PlayerANewRating,
                now),
            cancellationToken);

        await _playerRepository.AddRatingHistoryAsync(
            new PlayerRatingHistory(
                Guid.NewGuid(),
                finishedGame.WhitePlayerId,
                finishedGame.Id,
                change.PlayerBOldRating,
                change.PlayerBNewRating,
                now),
            cancellationToken);

        await AwardAchievementsAsync(
            finishedGame.BlackPlayerId,
            blackStats,
            change.PlayerANewRating,
            now,
            cancellationToken);

        await AwardAchievementsAsync(
            finishedGame.WhitePlayerId,
            whiteStats,
            change.PlayerBNewRating,
            now,
            cancellationToken);

        return new GameSettlementResult(
            new RatingChangeDto(
                finishedGame.BlackPlayerId,
                change.PlayerAOldRating,
                change.PlayerANewRating),
            new RatingChangeDto(
                finishedGame.WhitePlayerId,
                change.PlayerBOldRating,
                change.PlayerBNewRating));
    }

    private async Task AwardAchievementsAsync(
        Guid userId,
        PlayerStats stats,
        int newRating,
        DateTimeOffset now,
        CancellationToken ct)
    {
        var existing =
            await _playerRepository.GetAchievementsAsync(
                userId,
                ct);

        var earned = existing
            .Select(x => x.Code)
            .ToHashSet();

        var eligible = new List<AchievementCode>();

        if (stats.GamesPlayed >= 1)
            eligible.Add(AchievementCode.FirstGame);

        if (stats.Wins >= 10)
            eligible.Add(AchievementCode.TenWins);

        if (stats.Wins >= 100)
            eligible.Add(AchievementCode.HundredWins);

        if (stats.GamesPlayed >= 50)
            eligible.Add(AchievementCode.FiftyGames);

        if (stats.GamesPlayed >= 500)
            eligible.Add(AchievementCode.FiveHundredGames);

        if (newRating >= 1800)
            eligible.Add(AchievementCode.Rating1800);

        if (newRating >= 2000)
            eligible.Add(AchievementCode.Rating2000);

        if (stats.Draws >= 1)
            eligible.Add(AchievementCode.FirstDraw);

        foreach (var code in eligible)
        {
            if (earned.Contains(code))
                continue;

            await _playerRepository.AddAchievementAsync(
                new PlayerAchievement(
                    Guid.NewGuid(),
                    userId,
                    code,
                    now),
                ct);
        }
    }
}
