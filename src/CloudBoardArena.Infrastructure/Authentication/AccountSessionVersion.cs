namespace CloudBoardArena.Infrastructure.Authentication;

public static class AccountSessionVersion
{
    public const string ClaimName = "session_version";

    public static string From(string? securityStamp)
    {
        if (string.IsNullOrWhiteSpace(securityStamp))
        {
            throw new InvalidOperationException(
                "Account security stamp is missing.");
        }

        var bytes = Encoding.UTF8.GetBytes(
            securityStamp);

        return Convert.ToHexString(
            SHA256.HashData(bytes));
    }

    public static async Task<bool> IsValidAsync(
        ApplicationDbContext db,
        ClaimsPrincipal? principal,
        CancellationToken ct)
    {
        var subject = principal?
            .FindFirst("sub")?.Value;

        var version = principal?
            .FindFirst(ClaimName)?.Value;

        if (!Guid.TryParse(subject, out var userId)
            || string.IsNullOrWhiteSpace(version))
        {
            return false;
        }

        var user = await db.Users
            .AsNoTracking()
            .Where(user =>
                user.Id == userId
                && user.DeletedAt == null)
            .Select(user => new
            {
                user.SecurityStamp
            })
            .SingleOrDefaultAsync(ct);

        return user is not null
            && !string.IsNullOrWhiteSpace(
                user.SecurityStamp)
            && string.Equals(
                version,
                From(user.SecurityStamp),
                StringComparison.Ordinal);
    }
}