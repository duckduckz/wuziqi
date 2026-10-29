namespace CloudBoardArena.Domain.Messaging;

public sealed class PrivateMessage
{
    public const int MaxContentLength = 2000;

    public Guid Id { get; private set; }

    public Guid SenderUserId { get; private set; }

    public Guid ConversationId { get; private set; }

    public string Content { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? ReadAt { get; private set; }

    public bool IsRead => ReadAt.HasValue;


    private PrivateMessage()
    {
        Content = string.Empty;
    }


    public PrivateMessage(
        Guid id,
        Guid senderUserId,
        Guid conversationId,
        string content,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Private message id cannot be empty.",
                nameof(id));
        }

        if (senderUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Sender user id cannot be empty.",
                nameof(senderUserId));
        }

        if (conversationId == Guid.Empty)
        {
            throw new ArgumentException(
                "Conversation id cannot be empty.",
                nameof(conversationId));
        }

        ValidateContent(content);

        Id = id;
        SenderUserId = senderUserId;
        ConversationId = conversationId;
        Content = content;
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
                "Read time cannot be before message creation time.",
                nameof(now));
        }

        ReadAt = now;
    }


    private static void ValidateContent(
        string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            throw new ArgumentException(
                "Private message content cannot be empty.",
                nameof(content));
        }

        if (content.Length > MaxContentLength)
        {
            throw new ArgumentException(
                $"Private message content cannot exceed {MaxContentLength} characters.",
                nameof(content));
        }
    }
}
