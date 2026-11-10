namespace CloudBoardArena.Application.Rooms.Abstractions;

public interface IRoomService
{
    // Get paginated room list
    Task<PagedResult<RoomListItemReadModel>> GetRoomsAsync(
        RoomStatus? status,
        RoomVisibility? visibility,
        PageRequest page,
        CancellationToken cancellationToken = default);

    // Get one room by ID
    Task<RoomDetailsResult> GetRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    // Create room
    Task<RoomDetailsResult> CreateRoomAsync(
        CreateRoomCommand command,
        CancellationToken cancellationToken = default);

    // Join room
    Task<RoomDetailsResult> JoinRoomAsync(
        Guid roomId,
        JoinRoomCommand command,
        CancellationToken cancellationToken = default);

    // Leave room
    Task LeaveRoomAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    // checks private room viewing permissions.
    Task<RoomDetailsResult> GetRoomForViewerAsync(
        Guid roomId,
        CancellationToken cancellationToken = default);

    // only host can start a full waiting room
    Task<RoomDetailsResult> StartGameAsync(
        Guid roomId,
        CancellationToken cancellationToken = default
    );

    Task<RoomDetailsResult> UpdateRoomSettingsAsync(
        Guid roomId,
        UpdateRoomSettingsCommand command,
        CancellationToken cancellationToken = default);
}
