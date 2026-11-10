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
}
