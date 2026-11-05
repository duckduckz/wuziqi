namespace CloudBoardArena.Infrastructure.Rooms;

public sealed class RoomPasswordService : IRoomPasswordService
{
    private readonly PasswordHasher<string> _hasher = new();

    public string HashPassword(string password)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(password);
        return _hasher.HashPassword("CloudBoardArena.Room",
        password);
    }

    public bool VerifyPassword(
        string passwordHash,
        string suppliedPassword
    )
    {
        if (string.IsNullOrWhiteSpace(passwordHash) || string.IsNullOrEmpty(suppliedPassword))
        {
            return false;
        }

        var result = _hasher.VerifyHashedPassword(
            "CloudBoardArena.Room",
            passwordHash,
            suppliedPassword
        );

        return result != PasswordVerificationResult.Failed;
    }
}
