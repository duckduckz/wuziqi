namespace CloudBoardArena.Application.Common.Abstractions;

public interface IReportRepository
{
    Task<Report> GetByIdAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<ReportReadModel>> GetReportsAsync(
        ReportStatus? status,
        int skip,
        int take,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        Report report,
        CancellationToken cancellationToken = default);
}
