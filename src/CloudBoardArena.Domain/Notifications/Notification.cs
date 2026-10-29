namespace CloudBoardArena.Domain.Notifications;

public sealed class Notification
{
    public const int MaxTitleLength = 200;
    public const int MaxMessageLength = 1000;

    public Guid Id { get; private set; }

    public Guid UserId { get; private set; }

    public NotificationType Type { get; private set; }

    public string Title { get; private set; }

    public string Message { get; private set; }

    public Guid? RelatedEntityId { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? ReadAt { get; private set; }

    public bool IsRead => ReadAt.HasValue;


    private Notification()
    {
        Title = string.Empty;
        Message = null;
    }


    public Notification(
        Guid id,
        Guid userId,
        NotificationType type,
        string title,
        string message,
        Guid? relatedEntityId,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Notification id cannot be empty.",
                nameof(id));
        }

        if (userId == Guid.Empty)
        {
            throw new ArgumentException(
                "Notification user id cannot be empty.",
                nameof(userId));
        }

        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException(
                "Notification title cannot be empty.",
                nameof(title));
        }

        var normalizedTitle = title.Trim();

        if (normalizedTitle.Length > MaxTitleLength)
        {
            throw new ArgumentException(
                $"Notification title cannot exceed {MaxTitleLength} characters.",
                nameof(title));
        }

        if (message is not null
            && message.Length > MaxMessageLength)
        {
            throw new ArgumentException(
                $"Notification message cannot exceed {MaxMessageLength} characters.",
                nameof(message));
        }

        Id = id;
        UserId = userId;
        Type = type;
        Title = normalizedTitle;
        Message = NormalizeOptionalText(message);
        RelatedEntityId = relatedEntityId;
        CreatedAt = createdAt;
    }


    public void MarkRead(
        DateTimeOffset now)
    {
        if (ReadAt.HasValue)
        {
            return;
        }

        if (now < CreatedAt)
        {
            throw new ArgumentException(
                "Notification read time cannot be before creation time.",
                nameof(now));
        }

        ReadAt = now;
    }


    private static string NormalizeOptionalText(
        string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        return value.Trim();
    }
}
