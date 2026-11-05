using CloudBoardArena.Domain.Operations;

namespace CloudBoardArena.Domain.Tests.Operations;

public sealed class ReportTests
{
    private static readonly DateTimeOffset CreatedAt =
        new(2026, 11, 5, 10, 0, 0, TimeSpan.Zero);

    private static Report CreateReport()
    {
        return new Report(
            Guid.NewGuid(),
            Guid.NewGuid(),
            ReportTargetType.LobbyMessage,
            Guid.NewGuid(),
            "Inappropriate message",
            CreatedAt);
    }

    [Fact]
    public void NewReport_StartsOpen()
    {
        var report = CreateReport();

        Assert.Equal(
            ReportStatus.Open,
            report.Status);

        Assert.Null(report.ReviewedAt);
        Assert.Null(report.ResolvedAt);
        Assert.Null(report.ReviewedByUserId);
    }

    [Fact]
    public void Reason_IsTrimmed()
    {
        var report = new Report(
            Guid.NewGuid(),
            Guid.NewGuid(),
            ReportTargetType.User,
            Guid.NewGuid(),
            "   Harassment   ",
            CreatedAt);

        Assert.Equal(
            "Harassment",
            report.Reason);
    }

    [Fact]
    public void EmptyReason_IsRejected()
    {
        Assert.Throws<ArgumentException>(() =>
            new Report(
                Guid.NewGuid(),
                Guid.NewGuid(),
                ReportTargetType.User,
                Guid.NewGuid(),
                "   ",
                CreatedAt));
    }

    [Fact]
    public void InvalidTargetType_IsRejected()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new Report(
                Guid.NewGuid(),
                Guid.NewGuid(),
                (ReportTargetType)999,
                Guid.NewGuid(),
                "Invalid target test",
                CreatedAt));
    }

    [Fact]
    public void Report_CanBeMarkedReviewed()
    {
        var report = CreateReport();
        var reviewerId = Guid.NewGuid();
        var reviewedAt = CreatedAt.AddMinutes(10);

        report.MarkReviewed(
            reviewerId,
            reviewedAt);

        Assert.Equal(
            ReportStatus.Reviewed,
            report.Status);

        Assert.Equal(
            reviewerId,
            report.ReviewedByUserId);

        Assert.Equal(
            reviewedAt,
            report.ReviewedAt);
    }

    [Fact]
    public void Report_CannotBeReviewedTwice()
    {
        var report = CreateReport();

        report.MarkReviewed(
            Guid.NewGuid(),
            CreatedAt.AddMinutes(1));

        Assert.Throws<InvalidOperationException>(() =>
            report.MarkReviewed(
                Guid.NewGuid(),
                CreatedAt.AddMinutes(2)));
    }

    [Fact]
    public void OpenReport_CannotBeResolved()
    {
        var report = CreateReport();

        Assert.Throws<InvalidOperationException>(() =>
            report.Resolve(
                CreatedAt.AddMinutes(10)));
    }

    [Fact]
    public void OpenReport_CannotBeDismissed()
    {
        var report = CreateReport();

        Assert.Throws<InvalidOperationException>(() =>
            report.Dismiss(
                CreatedAt.AddMinutes(10)));
    }

    [Fact]
    public void ReviewedReport_CanBeResolved()
    {
        var report = CreateReport();

        report.MarkReviewed(
            Guid.NewGuid(),
            CreatedAt.AddMinutes(5));

        report.Resolve(
            CreatedAt.AddMinutes(10));

        Assert.Equal(
            ReportStatus.Resolved,
            report.Status);

        Assert.Equal(
            CreatedAt.AddMinutes(10),
            report.ResolvedAt);
    }

    [Fact]
    public void ReviewedReport_CanBeDismissed()
    {
        var report = CreateReport();

        report.MarkReviewed(
            Guid.NewGuid(),
            CreatedAt.AddMinutes(5));

        report.Dismiss(
            CreatedAt.AddMinutes(10));

        Assert.Equal(
            ReportStatus.Dismissed,
            report.Status);

        Assert.Equal(
            CreatedAt.AddMinutes(10),
            report.ResolvedAt);
    }

    [Fact]
    public void ResolvedReport_CannotBeDismissed()
    {
        var report = CreateReport();

        report.MarkReviewed(
            Guid.NewGuid(),
            CreatedAt.AddMinutes(5));

        report.Resolve(
            CreatedAt.AddMinutes(10));

        Assert.Throws<InvalidOperationException>(() =>
            report.Dismiss(
                CreatedAt.AddMinutes(11)));
    }

    [Fact]
    public void ReviewTime_CannotPrecedeCreation()
    {
        var report = CreateReport();

        Assert.Throws<ArgumentException>(() =>
            report.MarkReviewed(
                Guid.NewGuid(),
                CreatedAt.AddMinutes(-1)));
    }

    [Fact]
    public void CompletionTime_CannotPrecedeReview()
    {
        var report = CreateReport();

        report.MarkReviewed(
            Guid.NewGuid(),
            CreatedAt.AddMinutes(10));

        Assert.Throws<ArgumentException>(() =>
            report.Resolve(
                CreatedAt.AddMinutes(5)));
    }
}