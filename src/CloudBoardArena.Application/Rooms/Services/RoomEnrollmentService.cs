namespace CloudBoardArena.Application.Rooms.Services;

public sealed class RoomEnrollmentService
    : IRoomEnrollmentService
{
    private readonly IRoomRepository _rooms;
    // private readonly IGameRepository _games;
    private readonly IRoomPasswordService _passwords;
    private readonly TimeProvider _clock;

    public RoomEnrollmentService(
        IRoomRepository rooms,
        // IGameRepository games,
        IRoomPasswordService passwords,
        TimeProvider clock)
    {
        _rooms = rooms;
        // _games = games;
        _passwords = passwords;
        _clock = clock;
    }

    public async Task JoinLockedAsync(
        Guid roomId,
        Guid joiningUserId,
        string password,
        bool authorizedInvitation,
        CancellationToken ct = default)
    {
        // have to called INSIDE a transaction, and AFTER acquiring membership + room locks.
        var room = await _rooms.GetForJoinAsync(
            roomId, ct);

        if (room is null)
        {
            throw AppException.NotFound(
                ErrorCodes.RoomNotFound,
                "Room was not found.");
        }

        if (await _rooms.IsUserInRoomAsync(
                roomId, joiningUserId, ct))
        {
            throw AppException.Conflict(
                ErrorCodes.AlreadyInRoom,
                "You are already in this room.");
        }

        if (await _rooms.HasActiveRoomAsync(
                joiningUserId, ct))
        {
            throw AppException.Conflict(
                ErrorCodes.AlreadyInRoom,
                "Leave your current room before joining another.");
        }

        var players = await _rooms.GetActivePlayersAsync(
            roomId, ct);

        if (players.Count >= Room.MaxPlayers)
        {
            throw AppException.Conflict(
                ErrorCodes.RoomFull,
                "Room is full.");
        }

        if (!room.CanJoin()
            || players.Count != 1
            || players[0].UserId != room.HostUserId)
        {
            throw AppException.Conflict(
                ErrorCodes.RoomNotJoinable,
                "Room is not accepting a second player.");
        }

        // valid invitation authorizes entry to a private room without revealing its password to the invitee.
        if (room.PasswordHash is not null
            && !authorizedInvitation)
        {
            if (!_passwords.VerifyPassword(
                    room.PasswordHash,
                    password ?? string.Empty))
            {
                throw AppException.BadRequest(
                    ErrorCodes.InvalidRoomPassword,
                    "Room password is incorrect.");
            }
        }

        var now = _clock.GetUtcNow();

        var membership = new RoomPlayer(
            Guid.NewGuid(),
            roomId,
            joiningUserId,
            now);

        await _rooms.AddPlayerAsync(membership, ct);

        // var game = new Game(
        //     Guid.NewGuid(),
        //     roomId,
        //     room.HostUserId,
        //     joiningUserId,
        //     now);

        // await _rooms.AddPlayerAsync(membership, ct);
        // await _games.AddAsync(game, ct);

        // room.MarkPlaying(now);

        // return game.Id;
    }
}
