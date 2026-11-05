using CloudBoardArena.Domain.Messaging;

namespace CloudBoardArena.Domain.Tests.Messaging;

public sealed class ConversationTests
{
    [Fact]
    public void Participants_AreStoredInNormalizedOrder()
    {
        var a = Guid.Parse(
            "00000000-0000-0000-0000-000000000001");

        var b = Guid.Parse(
            "00000000-0000-0000-0000-000000000002");

        var conversation = new Conversation(
            Guid.NewGuid(),
            b,
            a,
            DateTimeOffset.UtcNow);

        Assert.Equal(a, conversation.UserAId);
        Assert.Equal(b, conversation.UserBId);
    }

    [Fact]
    public void UserCannotMessageThemselves()
    {
        var userId = Guid.NewGuid();

        Assert.Throws<InvalidOperationException>(() =>
            new Conversation(
                Guid.NewGuid(),
                userId,
                userId,
                DateTimeOffset.UtcNow));
    }

    [Fact]
    public void GetOtherUser_ReturnsOppositeParticipant()
    {
        var alice = Guid.NewGuid();
        var bob = Guid.NewGuid();

        var conversation = new Conversation(
            Guid.NewGuid(),
            alice,
            bob,
            DateTimeOffset.UtcNow);

        Assert.Equal(
            bob,
            conversation.GetOtherUserId(alice));

        Assert.Equal(
            alice,
            conversation.GetOtherUserId(bob));
    }
}
