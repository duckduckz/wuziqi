namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize(Roles = "Player,Admin")]
[Route("api/auth/account")]
public sealed class AccountSettingsController : ControllerBase
{
    private readonly IAccountSettingsService _account;

    public AccountSettingsController(
        IAccountSettingsService account)
    {
        _account = account;
    }

    [HttpPost("change-password")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        CancellationToken ct)
    {
        await _account.ChangePasswordAsync(
            request.CurrentPassword,
            request.NewPassword,
            ct);

        RefreshTokenCookie.Delete(Response);

        return NoContent();
    }

    [HttpPost("change-email/request")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> RequestEmailChange(
        [FromBody] RequestEmailChangeRequest request,
        CancellationToken ct)
    {
        await _account.RequestEmailChangeAsync(
            request.CurrentPassword,
            request.NewEmail,
            ct);

        return Accepted();
    }

    [HttpPost("change-email/confirm")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> ConfirmEmailChange(
        [FromBody] ConfirmEmailChangeRequest request,
        CancellationToken ct)
    {
        await _account.ConfirmEmailChangeAsync(
            request.CurrentPassword,
            request.NewEmail,
            request.Token,
            ct);

        RefreshTokenCookie.Delete(Response);

        return NoContent();
    }

    [HttpPost("delete")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    public async Task<IActionResult> DeleteAccount(
        [FromBody] DeleteAccountRequest request,
        CancellationToken ct)
    {
        await _account.DeleteAccountAsync(
            request.CurrentPassword,
            request.Confirmation,
            ct);

        RefreshTokenCookie.Delete(Response);

        return NoContent();
    }

    [HttpGet("deletion-availability")]
    public IActionResult GetDeletionAvailability(
        [FromServices] IConfiguration configuration)
    {
        var enabled =
            configuration.GetValue<bool>(
                "AccountDeletion:Enabled")
            && !User.IsInRole("Admin");

        return Ok(new
        {
            enabled
        });
    }
}