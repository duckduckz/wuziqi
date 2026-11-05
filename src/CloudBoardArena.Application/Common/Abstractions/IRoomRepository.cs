namespace CloudBoardArena.Application.Common.Abstractions;

public interface IRoomRepository
{
    Task<Room> GetByIdAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    Task<Room> GetForJoinAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    Task<RoomPlayer> GetActivePlayerAsync(
        Guid roomId,
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<RoomPlayer>> GetActivePlayersAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    Task<int> GetActivePlayerCountAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    Task<bool> IsUserInRoomAsync(
        Guid roomId,
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<bool> HasActiveRoomAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task<IReadOnlyList<RoomListItemReadModel>> GetRoomListAsync(
        RoomStatus? status,
        RoomVisibility? visibility,
        int skip,
        int take,
        CancellationToken cancellationToken = default);

    Task<long> CountRoomListAsync(
        RoomStatus? status,
        RoomVisibility? visibility,
        CancellationToken cancellationToken = default);


    Task AddAsync(
        Room room,
        CancellationToken cancellationToken = default);

    Task AddPlayerAsync(
        RoomPlayer roomPlayer,
        CancellationToken cancellationToken = default);


    Task LockRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    Task LockUserMembershipAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
