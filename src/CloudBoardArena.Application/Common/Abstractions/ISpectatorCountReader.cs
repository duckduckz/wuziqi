namespace CloudBoardArena.Application.Common.Abstractions;

public interface ISpectatorCountReader
{
    int GetSpectatorCount(Guid gameId);
}