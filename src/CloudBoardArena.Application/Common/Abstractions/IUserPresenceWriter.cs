namespace CloudBoardArena.Application.Common.Abstractions;

public interface IUserPresenceWriter
{
    Task SetLastSeenAsync(
        Guid userId,
        DateTimeOffset lastSeenAt,
        CancellationToken cancellationToken = default);
}