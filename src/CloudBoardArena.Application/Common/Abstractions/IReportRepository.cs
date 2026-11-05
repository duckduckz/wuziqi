namespace CloudBoardArena.Application.Common.Abstractions;

public interface IReportRepository
{
    // read one report.
    Task<Report> GetByIdAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    // loadreport with a postgreSQL row lock.must be called inside a transaction.
    Task<Report> GetForUpdateAsync(
        Guid reportId,
        CancellationToken cancellationToken = default);

    // admin report list.
    Task<IReadOnlyList<ReportReadModel>> GetReportsAsync(
        ReportStatus? status,
        int skip,
        int take,
        CancellationToken cancellationToken = default);

    // pagination total count.
    Task<long> CountReportsAsync(
        ReportStatus? status,
        CancellationToken cancellationToken = default);

    // validate the polymorphic target and access rights.
    Task<bool> TargetExistsAndAccessibleAsync(
        ReportTargetType targetType,
        Guid targetEntityId,
        Guid reporterUserId,
        CancellationToken cancellationToken = default);

    // insert a new report.
    Task AddAsync(
        Report report,
        CancellationToken cancellationToken = default);
}