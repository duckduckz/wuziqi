namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IPasswordRecoveryService _passwordRecovery;

    public AuthController(
        IAuthService authService, 
        IPasswordRecoveryService passwordRecovery)
    {
        _authService = authService;
        _passwordRecovery = passwordRecovery;
    }

    [AllowAnonymous]
    [HttpPost("register")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<ActionResult<AuthResponse>> Register(
        RegisterRequest request,
        CancellationToken cancellationToken
    )
    {
        var result = await _authService.RegisterAsync(
            new RegisterAuthRequest(
                request.UserName,
                request.Email,
                request.Password
            ),
            CreateSessionContext(),
            cancellationToken
        );

        RefreshTokenCookie.Write(
            Response,
            result.RefreshToken,
            result.RefreshTokenExpiresAt
        );

        return StatusCode(
            StatusCodes.Status201Created,
            MapAuthResponse(result)
        );
    }

    [AllowAnonymous]
    [HttpPost("login")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _authService.LoginAsync(
            new LoginAuthRequest(
                request.UserNameOrEmail,
                request.Password
            ),
            CreateSessionContext(),
            cancellationToken
        );

        RefreshTokenCookie.Write(
            Response,
            result.RefreshToken,
            result.RefreshTokenExpiresAt
        );

        return Ok(MapAuthResponse(result));
    }

    [AllowAnonymous]
    [HttpPost("forgot-password")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> ForgotPassword(
        [FromBody] ForgotPasswordRequest request,
        CancellationToken ct)
    {
        await _passwordRecovery.RequestResetAsync(
            request.Email,
            ct);

        return Accepted(new
        {
            message =
                "If this email is registered, a reset link will be sent."
        });
    }

    [AllowAnonymous]
    [HttpPost("reset-password")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> ResetPassword(
        [FromBody] ResetPasswordRequest request,
        CancellationToken ct)
    {
        await _passwordRecovery.ResetPasswordAsync(
            request.Email,
            request.Token,
            request.NewPassword,
            ct);

        return NoContent();
    }
    [AllowAnonymous]
    [HttpPost("refresh")]
    [EnableRateLimiting(RateLimitPolicies.Refresh)]
    public async Task<ActionResult<AuthResponse>> Refresh(CancellationToken cancellationToken)
    {
        Request.Cookies.TryGetValue(
            RefreshTokenCookie.Name,
            out var rawRefreshToken
        );

        var result = await _authService.RefreshAsync(
            rawRefreshToken,
            CreateSessionContext(),
            cancellationToken
        );

        RefreshTokenCookie.Write(
            Response,
            result.RefreshToken,
            result.RefreshTokenExpiresAt
        );

        return Ok(MapAuthResponse(result));
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(CancellationToken cancellationToken)
    {
        Request.Cookies.TryGetValue(RefreshTokenCookie.Name, out var rawRefreshToken);

        await _authService.LogoutAsync(rawRefreshToken, cancellationToken);

        RefreshTokenCookie.Delete(Response);

        return NoContent();
    }

    [Authorize]
    [HttpPost("logout-all")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> LogoutAll(CancellationToken cancellationToken)
    {
        await _authService.LogoutAllAsync(cancellationToken);

        RefreshTokenCookie.Delete(Response);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<AuthUserResponse>> Me(CancellationToken cancellationToken)
    {
        var user = await _authService.GetCurrentUserAsync(cancellationToken);

        return Ok(new AuthUserResponse(
            user.UserId,
            user.UserName,
            user.Email,
            user.Roles
        ));
    }

    private AuthSessionContext CreateSessionContext()
    {
        return new AuthSessionContext(
            Request.Headers.UserAgent.ToString(),
            HttpContext.Connection.RemoteIpAddress?.ToString() ?? string.Empty
        );
    }

    private static AuthResponse MapAuthResponse(AuthSessionResult result)
    {
        return new AuthResponse(
            new AuthUserResponse(
                result.User.UserId,
                result.User.UserName,
                result.User.Email,
                result.User.Roles
            ),
            result.AccessToken,
            result.AccessTokenExpiresAt
        );
    }
}
