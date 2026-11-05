namespace CloudBoardArena.Application.Rooms.Abstractions;

public interface IRoomPasswordService
{
    string HashPassword(string password);
    bool VerifyPassword(
        string passwordHash,
        string suppliedPassword
    );
}
