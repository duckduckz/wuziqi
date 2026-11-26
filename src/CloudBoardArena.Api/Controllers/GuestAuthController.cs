using CloudBoardArena.Infrastructure.Authentication;

namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/auth/guest")]
public sealed class GuestAuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _users;
    private readonly ApplicationDbContext _db;
    private readonly ITokenService _tokens;
    private readonly TimeProvider _clock;

    public GuestAuthController(
        UserManager<ApplicationUser> users,
        ApplicationDbContext db,
        ITokenService tokens,
        TimeProvider clock)
    {
        _users = users;
        _db = db;
        _tokens = tokens;
        _clock = clock;
    }

    [AllowAnonymous]
    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Guest)]
    public async Task<ActionResult<AuthResponse>> Create(
        CancellationToken ct)
    {
        var now = _clock.GetUtcNow();
        var userId = Guid.NewGuid();

        var suffix = userId.ToString("N");

        var username = $"Guest-{suffix[..8]}";

        // internal identifier only
        var email = $"guest-{suffix}@guest.invalid";

        await using var transaction =
            await _db.Database.BeginTransactionAsync(ct);

        var user = new ApplicationUser
        {
            Id = userId,
            UserName = username,
            Email = email,
            EmailConfirmed = false,
            CreatedAt = now
        };

        // no password and no registration form.
        var created = await _users.CreateAsync(user);

        if (!created.Succeeded)
        {
            throw new InvalidOperationException(
                "Could not create guest session.");
        }

        var assigned = await _users.AddToRoleAsync(
            user,
            AppRoles.Guest);

        if (!assigned.Succeeded)
        {
            throw new InvalidOperationException(
                "Could not assign guest role.");
        }

        var roles = new[] { AppRoles.Guest };
        
        var sessionVersion = AccountSessionVersion.From(
            user.SecurityStamp);

        var access = _tokens.CreateAccessToken(
            userId,
            username,
            email,
            roles,
            now,
            sessionVersion);

        var refresh = _tokens.CreateRefreshToken(now);

        _db.RefreshTokens.Add(
            new RefreshToken(
                Guid.NewGuid(),
                userId,
                refresh.TokenHash,
                refresh.ExpiresAt,
                now,
                "Anonymous browser session",
                HttpContext.Connection.RemoteIpAddress?
                    .ToString(),
                sessionVersion));

        await _db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        RefreshTokenCookie.Write(
            Response,
            refresh.RawToken,
            refresh.ExpiresAt);

        return StatusCode(
            StatusCodes.Status201Created,
            new AuthResponse(
                new AuthUserResponse(
                    userId,
                    username,
                    email,
                    roles),
                access.AccessToken,
                access.ExpiresAt));
    }
}