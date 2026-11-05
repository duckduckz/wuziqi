namespace CloudBoardArena.Application.Games.Abstractions;

public interface IGameSettlementService
{
    Task ApplyAsync(
        Game finishedGame,
        DateTimeOffset now,
        CancellationToken cancellationToken = default
    );

}
