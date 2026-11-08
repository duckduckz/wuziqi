namespace CloudBoardArena.Application.Common.Abstractions;

public interface IGameSpectatorReader
{
    bool IsSpectating(Guid userId, Guid gameId);
}