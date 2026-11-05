namespace CloudBoardArena.Application.Moderation.Abstractions;

public interface IReportService
{
    // player or Admin
    Task<ReportReadModel> CreateAsync(
        ReportTargetType targetType,
        Guid targetEntityId,
        string reason,
        CancellationToken cancellationToken = default);

    // admin only
    Task<PagedResult<ReportReadModel>> GetReportsAsync(
        ReportStatus? status,
        PageRequest page,
        CancellationToken cancellationToken = default);

    Task<ReportReadModel> GetReportAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    Task<ReportReadModel> ReviewAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    Task<ReportReadModel> ResolveAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    Task<ReportReadModel> DismissAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);
}