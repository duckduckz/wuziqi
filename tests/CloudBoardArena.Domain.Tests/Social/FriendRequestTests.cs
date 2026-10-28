using CloudBoardArena.Domain.Social;


namespace CloudBoardArena.Domain.Tests.Social;

public sealed class FriendRequestTests
{
    [Fact]
    public void Pending_CanBeAccepted()
    {
        var senderId = Guid.NewGuid();
        var receiverId = Guid.NewGuid();

        var createdAt = DateTimeOffset.UtcNow;
        var respondedAt = createdAt.AddMinutes(1);

        var request = new FriendRequest(
            Guid.NewGuid(),
            senderId,
            receiverId,
            createdAt);

        request.Accept(respondedAt);

        Assert.Equal(
            FriendRequestStatus.Accepted,
            request.Status);

        Assert.Equal(
            respondedAt,
            request.RespondedAt);
    }


    [Fact]
    public void Pending_CanBeDeclined()
    {
        var request = CreatePendingRequest();

        var respondedAt = DateTimeOffset.UtcNow;

        request.Decline(respondedAt);

        Assert.Equal(
            FriendRequestStatus.Declined,
            request.Status);

        Assert.Equal(
            respondedAt,
            request.RespondedAt);
    }


    [Fact]
    public void Pending_CanBeCancelled()
    {
        var request = CreatePendingRequest();

        var respondedAt = DateTimeOffset.UtcNow;

        request.Cancel(respondedAt);

        Assert.Equal(
            FriendRequestStatus.Cancelled,
            request.Status);

        Assert.Equal(
            respondedAt,
            request.RespondedAt);
    }


    [Fact]
    public void Accepted_CannotBeAcceptedAgain()
    {
        var request = CreatePendingRequest();

        request.Accept(DateTimeOffset.UtcNow);

        Assert.Throws<InvalidOperationException>(
            () => request.Accept(DateTimeOffset.UtcNow));
    }


    [Fact]
    public void Accepted_CannotBeDeclined()
    {
        var request = CreatePendingRequest();

        request.Accept(DateTimeOffset.UtcNow);

        Assert.Throws<InvalidOperationException>(
            () => request.Decline(DateTimeOffset.UtcNow));
    }


    [Fact]
    public void Declined_CannotBeAccepted()
    {
        var request = CreatePendingRequest();

        request.Decline(DateTimeOffset.UtcNow);

        Assert.Throws<InvalidOperationException>(
            () => request.Accept(DateTimeOffset.UtcNow));
    }


    [Fact]
    public void User_CannotSendFriendRequestToThemselves()
    {
        var userId = Guid.NewGuid();

        Assert.Throws<InvalidOperationException>(
            () => new FriendRequest(
                Guid.NewGuid(),
                userId,
                userId,
                DateTimeOffset.UtcNow));
    }


    private static FriendRequest CreatePendingRequest()
    {
        return new FriendRequest(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            DateTimeOffset.UtcNow);
    }
}
