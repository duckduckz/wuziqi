namespace CloudBoardArena.Api.Controllers;

[ApiController]
[Authorize(Roles = AppRoles.Admin)]
[Route("api/admin/reports")]
public sealed class AdminReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public AdminReportsController(
        IReportService reportService)
    {
        _reportService = reportService;
    }

    // 1. GET REPORTS
    [HttpGet]
    [ProducesResponseType(
        typeof(PagedResult<ReportReadModel>),
        StatusCodes.Status200OK)]
    public async Task<
        ActionResult<PagedResult<ReportReadModel>>>
        GetReports(
            [FromQuery] ReportListQuery query,
            CancellationToken cancellationToken)
    {
        var result =
            await _reportService.GetReportsAsync(
                query.Status,
                query.ToPageRequest(),
                cancellationToken);

        return Ok(result);
    }

    // 2. GET REPORT DETAILS
    [HttpGet("{reportId:guid}")]
    [ProducesResponseType(
        typeof(ReportReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<ReportReadModel>>
        GetReport(
            Guid reportId,
            CancellationToken cancellationToken)
    {
        var result =
            await _reportService.GetReportAsync(
                reportId,
                cancellationToken);

        return Ok(result);
    }

    // 3. MARK REVIEWED
    [HttpPost("{reportId:guid}/review")]
    [ProducesResponseType(
        typeof(ReportReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<ReportReadModel>>
        ReviewReport(
            Guid reportId,
            CancellationToken cancellationToken)
    {
        var result =
            await _reportService.ReviewAsync(
                reportId,
                cancellationToken);

        return Ok(result);
    }

    // 4. RESOLVE REPORT

    [HttpPost("{reportId:guid}/resolve")]
    [ProducesResponseType(
        typeof(ReportReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<ReportReadModel>>
        ResolveReport(
            Guid reportId,
            CancellationToken cancellationToken)
    {
        var result =
            await _reportService.ResolveAsync(
                reportId,
                cancellationToken);

        return Ok(result);
    }

    // 5. DISMISS REPORT
    [HttpPost("{reportId:guid}/dismiss")]
    [ProducesResponseType(
        typeof(ReportReadModel),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<ReportReadModel>>
        DismissReport(
            Guid reportId,
            CancellationToken cancellationToken)
    {
        var result =
            await _reportService.DismissAsync(
                reportId,
                cancellationToken);

        return Ok(result);
    }
}