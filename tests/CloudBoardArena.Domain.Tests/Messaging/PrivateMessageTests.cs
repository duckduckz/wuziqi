using CloudBoardArena.Domain.Messaging;

namespace CloudBoardArena.Domain.Tests.Messaging;

public sealed class PrivateMessageTests
{
    [Fact]
    public void NewMessage_StartsUnread()
    {
        var message = CreateMessage();

        Assert.False(message.IsRead);
        Assert.Null(message.ReadAt);
    }

    [Fact]
    public void MarkRead_UpdatesReadTimestamp()
    {
        var message = CreateMessage();

        var readAt = message.CreatedAt.AddMinutes(1);

        message.MarkRead(readAt);

        Assert.True(message.IsRead);
        Assert.Equal(readAt, message.ReadAt);
    }

    [Fact]
    public void MarkRead_Twice_DoesNotChangeTimestamp()
    {
        var message = CreateMessage();

        var first = message.CreatedAt.AddMinutes(1);
        var second = message.CreatedAt.AddMinutes(2);

        message.MarkRead(first);
        message.MarkRead(second);

        Assert.Equal(first, message.ReadAt);
    }

    [Fact]
    public void EmptyMessage_IsRejected()
    {
        Assert.Throws<ArgumentException>(() =>
            new PrivateMessage(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.NewGuid(),
                "   ",
                DateTimeOffset.UtcNow));
    }

    private static PrivateMessage CreateMessage()
    {
        return new PrivateMessage(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Hello!",
            DateTimeOffset.UtcNow);
    }
}
