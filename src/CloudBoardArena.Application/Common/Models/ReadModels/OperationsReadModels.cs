namespace CloudBoardArena.Application.Common.Models.ReadModels;

public sealed record ReportReadModel(
    Guid Id,
    Guid ReporterUserId,
    ReportTargetType TargetType,
    Guid TargetEntityId,
    string Reason,
    ReportStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ReviewedAt,
    DateTimeOffset? ResolvedAt,
    Guid? ReviewedByUserId);
