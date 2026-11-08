using CloudBoardArena.Application.Common.Models;

namespace CloudBoardArena.Application.Common.Abstractions;

public interface IPresenceReader
{
    Task<PresenceSnapshot> GetStatusAsync(
        Guid userId,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyDictionary<Guid, PresenceSnapshot>> GetStatusesAsync(
        IEnumerable<Guid> userIds,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Guid>> GetOnlineUserIdsAsync(
        CancellationToken cancellationToken = default);
}

