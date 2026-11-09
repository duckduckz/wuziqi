namespace CloudBoardArena.Application.Rooms.Abstractions;

public interface IRoomEnrollmentService
{

    Task JoinLockedAsync(
        Guid roomId,
        Guid joiningUserId,
        string password,
        bool authorizedInvitation,
        CancellationToken ct = default);
}
