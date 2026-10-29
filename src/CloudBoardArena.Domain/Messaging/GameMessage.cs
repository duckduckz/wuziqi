namespace CloudBoardArena.Domain.Messaging;

public sealed class GameMessage
{
    public const int MaxContentLength = 1000;

    public Guid Id { get; private set; }

    public Guid SenderUserId { get; private set; }

    public Guid GameId { get; private set; }

    public string Content { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }


    private GameMessage()
    {
        Content = string.Empty;
    }


    public GameMessage(
        Guid id,
        Guid senderUserId,
        Guid gameId,
        string content,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Game message id cannot be empty.",
                nameof(id));
        }

        if (senderUserId == Guid.Empty)
        {
            throw new ArgumentException(
                "Sender user id cannot be empty.",
                nameof(senderUserId));
        }

        if (gameId == Guid.Empty)
        {
            throw new ArgumentException(
                "Game id cannot be empty.",
                nameof(gameId));
        }

        ValidateContent(content);

        Id = id;
        SenderUserId = senderUserId;
        GameId = gameId;
        Content = content;
        CreatedAt = createdAt;
    }


    private static void ValidateContent(
        string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            throw new ArgumentException(
                "Game message content cannot be empty.",
                nameof(content));
        }

        if (content.Length > MaxContentLength)
        {
            throw new ArgumentException(
                $"Game message content cannot exceed {MaxContentLength} characters.",
                nameof(content));
        }
    }
}
