namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize(Roles = AppRoles.Player + "," + AppRoles.Admin)]
[Route("api/reports")]
public sealed class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(
        IReportService reportService)
    {
        _reportService = reportService;
    }

    // POST /api/reports
    [HttpPost]
    [ProducesResponseType(
        typeof(ReportReadModel),
        StatusCodes.Status201Created)]
    public async Task<ActionResult<ReportReadModel>>
        CreateReport(
            [FromBody] CreateReportRequest request,
            CancellationToken cancellationToken)
    {
        // defensive checks if validation is ever bypassed.
        var targetType = request.TargetType
            ?? throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Target type is required.");

        var targetEntityId = request.TargetEntityId
            ?? throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Target entity ID is required.");

        var result = await _reportService.CreateAsync(
            targetType,
            targetEntityId,
            request.Reason ?? string.Empty,
            cancellationToken);

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }
}