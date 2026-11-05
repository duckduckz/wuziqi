namespace CloudBoardArena.Infrastructure.Persistence.Repositories;

public sealed class ReportRepository : IReportRepository
{
    private readonly ApplicationDbContext _dbContext;

    public ReportRepository(
        ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // 1. GET REPORT BY ID
    public async Task<Report?> GetByIdAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        return await _dbContext.Reports
            .AsNoTracking()
            .SingleOrDefaultAsync(
                report => report.Id == reportId,
                cancellationToken);
    }

    // 2. GET REPORT WITH ROW LOCK
    public async Task<Report?> GetForUpdateAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        if (_dbContext.Database.CurrentTransaction is null)
        {
            throw new InvalidOperationException(
                "Report updates require an active transaction.");
        }

        // db locks this report row until current transaction commits or rolls back.
        return await _dbContext.Reports
            .FromSqlInterpolated(
                $"""
                SELECT *
                FROM "Reports"
                WHERE "Id" = {reportId}
                FOR UPDATE
                """)
            .SingleOrDefaultAsync(cancellationToken);
    }

    // 3. SHARED REPORT FILTER
    private IQueryable<Report> BuildReportQuery(
        ReportStatus? status)
    {
        var reports =
            _dbContext.Reports.AsNoTracking();

        if (status.HasValue)
        {
            reports = reports.Where(
                report => report.Status == status.Value);
        }

        return reports;
    }

    // 4. GET PAGINATED REPORT LIST
    public async Task<IReadOnlyList<ReportReadModel>>
        GetReportsAsync(
            ReportStatus? status,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
    {
        return await BuildReportQuery(status)
            .OrderByDescending(report => report.CreatedAt)
            .ThenByDescending(report => report.Id)
            .Skip(skip)
            .Take(take)
            .Select(report => new ReportReadModel(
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

    // 5. COUNT REPORTS
    public async Task<long> CountReportsAsync(
        ReportStatus? status,
        CancellationToken cancellationToken = default)
    {
        return await BuildReportQuery(status)
            .LongCountAsync(cancellationToken);
    }

    // 6. VALIDATE POLYMORPHIC TARGET
    public async Task<bool> TargetExistsAndAccessibleAsync(
        ReportTargetType targetType,
        Guid targetEntityId,
        Guid reporterUserId,
        CancellationToken cancellationToken = default)
    {
        switch (targetType)
        {
            case ReportTargetType.User:
                return await _dbContext.Users
                    .AsNoTracking()
                    .AnyAsync(
                        user => user.Id == targetEntityId,
                        cancellationToken);

            case ReportTargetType.LobbyMessage:
                return await _dbContext.LobbyMessages
                    .AsNoTracking()
                    .AnyAsync(
                        message => message.Id == targetEntityId,
                        cancellationToken);

            case ReportTargetType.PrivateMessage:
                {
                    // only participants in the conversation can report a private message from it.
                    var query =
                        from message in _dbContext.PrivateMessages
                            .AsNoTracking()

                        join conversation in _dbContext.Conversations
                            .AsNoTracking()
                            on message.ConversationId
                            equals conversation.Id

                        where message.Id == targetEntityId
                            && (
                                conversation.UserAId == reporterUserId
                                || conversation.UserBId == reporterUserId
                            )

                        select message.Id;

                    return await query.AnyAsync(cancellationToken);
                }

            case ReportTargetType.GameMessage:
                {
                    // players can report their games messages.authenticated spectators may report messages from publicly visible games that allow spectators.
                    var query =
                        from message in _dbContext.GameMessages
                            .AsNoTracking()

                        join game in _dbContext.Games
                            .AsNoTracking()
                            on message.GameId equals game.Id

                        join room in _dbContext.Rooms
                            .AsNoTracking()
                            on game.RoomId equals room.Id

                        where message.Id == targetEntityId
                            && (
                                game.BlackPlayerId == reporterUserId
                                || game.WhitePlayerId == reporterUserId
                                || (
                                    room.Visibility
                                        == RoomVisibility.Public
                                    && room.AllowSpectators
                                )
                            )

                        select message.Id;

                    return await query.AnyAsync(cancellationToken);
                }

            default:
                return false;
        }
    }

    // 7. ADD REPORT
    public async Task AddAsync(
        Report report,
        CancellationToken cancellationToken = default)
    {
        await _dbContext.Reports.AddAsync(
            report,
            cancellationToken);
    }
}