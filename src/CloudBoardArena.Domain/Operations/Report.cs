namespace CloudBoardArena.Domain.Operations;

public sealed class Report
{
    public const int MaxReasonLength = 1000;

    public Guid Id { get; private set; }

    public Guid ReporterUserId { get; private set; }

    public ReportTargetType TargetType { get; private set; }

    public Guid TargetEntityId { get; private set; }

    public string Reason { get; private set; }

    public ReportStatus Status { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? ReviewedAt { get; private set; }

    public DateTimeOffset? ResolvedAt { get; private set; }

    public Guid? ReviewedByUserId { get; private set; }


    private Report()
    {
        Reason = string.Empty;
    }


    public Report(
        Guid id,
        Guid reporterUserId,
        ReportTargetType targetType,
        Guid targetEntityId,
        string reason,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Report id cannot be empty.",
                nameof(id));
        }

        if (reporterUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Reporter user id cannot be empty.",
                nameof(reporterUserId));
        }

        if (targetEntityId == Guid.Empty)
        {
            throw new ArgumentException(
                "Report target entity id cannot be empty.",
                nameof(targetEntityId));
        }

        if (!Enum.IsDefined(targetType))
        {
            throw new ArgumentOutOfRangeException(
                nameof(targetType),
                targetType,
                "invalid report target type"
            );
        }

        if (string.IsNullOrWhiteSpace(reason))
        {
            throw new ArgumentException(
                "Report reason cannot be empty.",
                nameof(reason));
        }

        var normalizedReason = reason.Trim();

        if (normalizedReason.Length > MaxReasonLength)
        {
            throw new ArgumentException(
                $"Report reason cannot exceed {MaxReasonLength} characters.",
                nameof(reason));
        }

        Id = id;
        ReporterUserId = reporterUserId;
        TargetType = targetType;
        TargetEntityId = targetEntityId;
        Reason = normalizedReason;

        Status = ReportStatus.Open;

        CreatedAt = createdAt;
    }


    public void MarkReviewed(
        Guid reviewedByUserId,
        DateTimeOffset now)
    {
        if (Status != ReportStatus.Open)
        {
            throw new InvalidOperationException(
                $"Only an open report can be reviewed. Current status is {Status}.");
        }

        if (reviewedByUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Reviewer user id cannot be empty.",
                nameof(reviewedByUserId));
        }

        if (now < CreatedAt)
        {
            throw new ArgumentException(
                "Review time cannot be before report creation time.",
                nameof(now));
        }

        Status = ReportStatus.Reviewed;
        ReviewedAt = now;
        ReviewedByUserId = reviewedByUserId;
    }


    public void Resolve(
        DateTimeOffset now)
    {
        EnsureReviewed();
        EnsureCompletionTime(now);

        Status = ReportStatus.Resolved;
        ResolvedAt = now;
    }


    public void Dismiss(
        DateTimeOffset now)
    {
        EnsureReviewed();
        EnsureCompletionTime(now);

        Status = ReportStatus.Dismissed;
        ResolvedAt = now;
    }


    private void EnsureReviewed()
    {
        if (Status != ReportStatus.Reviewed)
        {
            throw new InvalidOperationException(
                $"Report must be reviewed before it can be completed. Current status is {Status}.");
        }
    }


    private void EnsureCompletionTime(
        DateTimeOffset now)
    {
        if (ReviewedAt.HasValue
            && now < ReviewedAt.Value)
        {
            throw new ArgumentException(
                "Report completion time cannot be before review time.",
                nameof(now));
        }
    }
}
