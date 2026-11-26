namespace CloudBoardArena.Api.Controllers;

public sealed record UpdatePrivacyRequest(
    [property: Required] bool? ShowBio,
    [property: Required] bool? ShowJoinedDate,
    [property: Required] bool? ShowMatchHistory,
    [property: Required] bool? ShowRatingHistory);

[ApiController]
[Authorize(Roles = "Player,Admin")]
[Route("api/settings")]
public sealed class SettingsController : ControllerBase
{
    private readonly IProfilePrivacyService _privacy;

    public SettingsController(
        IProfilePrivacyService privacy)
    {
        _privacy = privacy;
    }

    [HttpGet("privacy")]
    public async Task<ActionResult<ProfilePrivacySettings>>
        GetPrivacy(CancellationToken ct)
    {
        var result = await _privacy.GetAsync(ct);

        return Ok(result);
    }

    [HttpPut("privacy")]
    public async Task<ActionResult<ProfilePrivacySettings>>
        UpdatePrivacy(
            [FromBody] UpdatePrivacyRequest request,
            CancellationToken ct)
    {
        if (request.ShowBio is null
            || request.ShowJoinedDate is null
            || request.ShowMatchHistory is null
            || request.ShowRatingHistory is null)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "All privacy preferences are required.");
        }

        var result = await _privacy.UpdateAsync(
            new ProfilePrivacySettings(
                request.ShowBio.Value,
                request.ShowJoinedDate.Value,
                request.ShowMatchHistory.Value,
                request.ShowRatingHistory.Value),
            ct);

        return Ok(result);
    }
}