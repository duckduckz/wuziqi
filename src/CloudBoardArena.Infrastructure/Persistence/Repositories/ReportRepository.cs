namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class ReportRepository : IReportRepository
{
    private readonly ApplicationDbContext _dbContext;

    public ReportRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }


    public async Task<Report?> GetByIdAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Reports
            .SingleOrDefaultAsync(
                report => report.Id == reportId,
                cancellationToken);
    }


    public async Task<IReadOnlyList<ReportReadModel>>
        GetReportsAsync(
            ReportStatus? status,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        var reports =
            _dbContext.Reports
                .AsNoTracking()
                .AsQueryable();

        if (status.HasValue)
        {
            reports = reports.Where(
                report =>
                    report.Status == status.Value);
        }

        return await reports
            .OrderByDescending(
                report => report.CreatedAt)
            .Skip(skip)
            .Take(take)
            .Select(report =>
                new ReportReadModel(
                    report.Id,
                    report.ReporterUserId,
                    report.TargetType,
                    report.TargetEntityId,
                    report.Reason,
                    report.Status,
                    report.CreatedAt,
                    report.ReviewedAt,
                    report.ResolvedAt,
                    report.ReviewedByUserId))
            .ToListAsync(cancellationToken);
    }


    public async Task AddAsync(
        Report report,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Reports.AddAsync(
            report,
            cancellationToken);
    }
}
