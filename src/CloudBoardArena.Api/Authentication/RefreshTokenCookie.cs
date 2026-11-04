namespace CloudBoardArena.Api.Authentication;

public static class RefreshTokenCookie
{
    public const string Name = "cloudboard.refresh_token";

    private const string Path = "/api/auth";

    public static void Write(
        HttpResponse response,
        string rawToken,
        DateTimeOffset expiresAt
    )
    {
        ArgumentNullException.ThrowIfNull(response);

        if (string.IsNullOrWhiteSpace(rawToken))
        {
            throw new ArgumentException(
                "refresh token cannot be empty",
                nameof(rawToken)
            );
        }

        response.Cookies.Append(
            Name,
            rawToken,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                Expires = expiresAt,
                IsEssential = true,
                Path = Path
            }
        );
    }

    public static void Delete(HttpResponse response)
    {
        ArgumentNullException.ThrowIfNull(response);

        response.Cookies.Delete(
            Name,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                IsEssential = true,
                Path = Path
            }
        );
    }
}
