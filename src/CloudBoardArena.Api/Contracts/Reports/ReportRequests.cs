namespace CloudBoardArena.Api.Contracts.Reports;

public sealed class CreateReportRequest
{
    public ReportTargetType? TargetType { get; set; }

    public Guid? TargetEntityId { get; set; }

    public string? Reason { get; set; }
}

public sealed class ReportListQuery : PageQuery
{
    public ReportStatus? Status { get; set; }
}