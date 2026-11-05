namespace CloudBoardArena.Application.Games.Abstractions;

public interface IGameSettlementService
{
    Task<GameSettlementResult> ApplyAsync(
        Game finishedGame,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);
}