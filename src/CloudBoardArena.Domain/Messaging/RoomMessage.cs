namespace CloudBoardArena.Domain.Messaging;

public sealed class RoomMessage
{
    public const int MaxContentLength = 1000;

    public Guid Id { get; private set; }
    public Guid RoomId { get; private set; }
    public Guid SenderUserId { get; private set; }
    public string Content { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; private set; } 

    private RoomMessage()
    {
    }

    public RoomMessage(
        Guid id,
        Guid roomId,
        Guid senderUserId,
        string content,
        DateTimeOffset createdAt
    )
    {
        if (id == Guid.Empty)
            throw new ArgumentException(
                "Message ID is required.", nameof(id));

        if (roomId == Guid.Empty)
            throw new ArgumentException(
                "Room ID is required.", nameof(roomId));

        if (senderUserId == Guid.Empty)
            throw new ArgumentException(
                "Sender ID is required.", nameof(senderUserId));

        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException(
                "Message cannot be empty.", nameof(content));

        content = content.Trim();

        if (content.Length > MaxContentLength)
            throw new ArgumentException(
                "Message is too long.", nameof(content));

        Id = id;
        RoomId = roomId;
        SenderUserId = senderUserId;
        Content = content;
        CreatedAt = createdAt;
    }
}