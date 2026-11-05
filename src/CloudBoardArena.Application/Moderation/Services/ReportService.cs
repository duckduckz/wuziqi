namespace CloudBoardArena.Application.Moderation.Services;

public sealed class ReportService : IReportService
{
    private readonly IReportRepository _reports;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public ReportService(
        IReportRepository reports,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _reports = reports;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    // 1. CREATE REPORT (PLAYER OR ADMIN)
    public async Task<ReportReadModel> CreateAsync(
        ReportTargetType targetType,
        Guid targetEntityId,
        string reason,
        CancellationToken cancellationToken = default)
    {
        var reporterUserId = GetCurrentUserId();

        EnsureCanSubmitReport();

        // defend application boundary too. future SignalR handler may call this service.
        if (!Enum.IsDefined(targetType))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Report target type is invalid.");
        }

        if (targetEntityId == Guid.Empty)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Target entity ID is required.");
        }

        if (string.IsNullOrWhiteSpace(reason)
            || reason.Trim().Length > Report.MaxReasonLength)
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                $"Reason must contain 1 to "
                + $"{Report.MaxReasonLength} characters.");
        }

        if (targetType == ReportTargetType.User
            && targetEntityId == reporterUserId)
        {
            throw AppException.BadRequest(
                ErrorCodes.CannotReportSelf,
                "You cannot report yourself.");
        }

        var targetExists =
            await _reports.TargetExistsAndAccessibleAsync(
                targetType,
                targetEntityId,
                reporterUserId,
                cancellationToken);

        if (!targetExists)
        {
            
            throw AppException.NotFound(
                ErrorCodes.ReportTargetNotFound,
                "Report target was not found.");
        }

        var report = new Report(
            Guid.NewGuid(),
            reporterUserId,
            targetType,
            targetEntityId,
            reason.Trim(),
            _clock.GetUtcNow());

        await _reports.AddAsync(
            report,
            cancellationToken);

        await _unitOfWork.SaveChangesAsync(
            cancellationToken);

        return Map(report);
    }

    // 2. ADMIN: GET PAGINATED REPORTS
    public async Task<PagedResult<ReportReadModel>>
        GetReportsAsync(
            ReportStatus? status,
            PageRequest page,
            CancellationToken cancellationToken = default)
    {
        EnsureAdmin();

        ArgumentNullException.ThrowIfNull(page);

        if (status.HasValue
            && !Enum.IsDefined(status.Value))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Report status is invalid.");
        }

        var totalCount =
            await _reports.CountReportsAsync(
                status,
                cancellationToken);

        var items =
            await _reports.GetReportsAsync(
                status,
                page.Skip,
                page.Take,
                cancellationToken);

        return new PagedResult<ReportReadModel>(
            items,
            page.Page,
            page.PageSize,
            totalCount);
    }

    // 3. ADMIN: GET ONE REPORT
    public async Task<ReportReadModel> GetReportAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        EnsureAdmin();

        var report = await _reports.GetByIdAsync(
            reportId,
            cancellationToken);

        if (report is null)
        {
            throw AppException.NotFound(
                ErrorCodes.ReportNotFound,
                "Report was not found.");
        }

        return Map(report);
    }

    // 4. ADMIN: MARK REVIEWED
    public async Task<ReportReadModel> ReviewAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        var adminUserId = EnsureAdmin();

        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                // Load with PostgreSQL FOR UPDATE.
                var report =
                    await GetRequiredForUpdateAsync(
                        reportId, ct);

                if (report.Status != ReportStatus.Open)
                {
                    throw AppException.Conflict(
                        ErrorCodes.ReportInvalidState,
                        "Only an open report can be reviewed.");
                }

                report.MarkReviewed(
                    adminUserId,
                    _clock.GetUtcNow());

                await _unitOfWork.SaveChangesAsync(ct);

                return Map(report);
            },
            cancellationToken);
    }

    // 5. ADMIN: RESOLVE
    public async Task<ReportReadModel> ResolveAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        EnsureAdmin();

        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var report =
                    await GetRequiredForUpdateAsync(
                        reportId, ct);

                if (report.Status != ReportStatus.Reviewed)
                {
                    throw AppException.Conflict(
                        ErrorCodes.ReportInvalidState,
                        "Report must be reviewed before resolution.");
                }

                report.Resolve(_clock.GetUtcNow());

                await _unitOfWork.SaveChangesAsync(ct);

                return Map(report);
            },
            cancellationToken);
    }

    // 6. ADMIN: DISMISS
    public async Task<ReportReadModel> DismissAsync(
        Guid reportId,
        CancellationToken cancellationToken = default)
    {
        EnsureAdmin();

        return await _unitOfWork.ExecuteInTransactionAsync(
            async ct =>
            {
                var report =
                    await GetRequiredForUpdateAsync(
                        reportId, ct);

                if (report.Status != ReportStatus.Reviewed)
                {
                    throw AppException.Conflict(
                        ErrorCodes.ReportInvalidState,
                        "Report must be reviewed before dismissal.");
                }

                report.Dismiss(_clock.GetUtcNow());

                await _unitOfWork.SaveChangesAsync(ct);

                return Map(report);
            },
            cancellationToken);
    }

    // HELPERS METHODS
    private async Task<Report> GetRequiredForUpdateAsync(
        Guid reportId,
        CancellationToken cancellationToken)
    {
        var report = await _reports.GetForUpdateAsync(
            reportId,
            cancellationToken);

        if (report is null)
        {
            throw AppException.NotFound(
                ErrorCodes.ReportNotFound,
                "Report was not found.");
        }

        return report;
    }

    private Guid GetCurrentUserId()
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty)
        {
            throw AppException.Unauthorized(
                ErrorCodes.Unauthorized,
                "Authentication is required.");
        }

        return _currentUser.UserId;
    }

    private void EnsureCanSubmitReport()
    {
        if (!_currentUser.IsInRole(AppRoles.Player)
            && !_currentUser.IsInRole(AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "You do not have permission to submit reports.");
        }
    }

    private Guid EnsureAdmin()
    {
        var userId = GetCurrentUserId();

        if (!_currentUser.IsInRole(AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Administrator access is required.");
        }

        return userId;
    }

    private static ReportReadModel Map(Report report)
    {
        return new ReportReadModel(
            report.Id,
            report.ReporterUserId,
            report.TargetType,
            report.TargetEntityId,
            report.Reason,
            report.Status,
            report.CreatedAt,
            report.ReviewedAt,
            report.ResolvedAt,
            report.ReviewedByUserId);
    }
}