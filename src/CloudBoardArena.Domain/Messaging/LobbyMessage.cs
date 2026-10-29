namespace CloudBoardArena.Domain.Messaging;

public sealed class LobbyMessage
{
    public const int MaxContentLength = 1000;

    public Guid Id { get; private set; }

    public Guid SenderUserId { get; private set; }

    public string Content { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }


    private LobbyMessage()
    {
        Content = string.Empty;
    }


    public LobbyMessage(
        Guid id,
        Guid senderUserId,
        string content,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Lobby message id cannot be empty.",
                nameof(id));
        }

        if (senderUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Sender user id cannot be empty.",
                nameof(senderUserId));
        }

        ValidateContent(content);

        Id = id;
        SenderUserId = senderUserId;
        Content = content;
        CreatedAt = createdAt;
    }


    private static void ValidateContent(
        string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            throw new ArgumentException(
                "Lobby message content cannot be empty.",
                nameof(content));
        }

        if (content.Length > MaxContentLength)
        {
            throw new ArgumentException(
                $"Lobby message content cannot exceed {MaxContentLength} characters.",
                nameof(content));
        }
    }
}
