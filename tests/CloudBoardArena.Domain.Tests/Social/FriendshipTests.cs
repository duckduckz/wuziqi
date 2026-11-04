using CloudBoardArena.Domain.Social;

namespace CloudBoardArena.Domain.Tests.Social;

public sealed class FriendshipTests
{
    [Fact]
    public void CreateFriendship_NormalizesUserOrder()
    {
        var firstUserId = Guid.Parse(
            "00000000-0000-0000-0000-000000000001");

        var secondUserId = Guid.Parse(
            "00000000-0000-0000-0000-000000000002");


        var friendship = new Friendship(
            Guid.NewGuid(),
            secondUserId,
            firstUserId,
            DateTimeOffset.UtcNow);


        Assert.Equal(
            firstUserId,
            friendship.UserAId);

        Assert.Equal(
            secondUserId,
            friendship.UserBId);
    }


    [Fact]
    public void Friendship_ContainsBothUsers()
    {
        var aliceId = Guid.NewGuid();
        var bobId = Guid.NewGuid();

        var friendship = new Friendship(
            Guid.NewGuid(),
            aliceId,
            bobId,
            DateTimeOffset.UtcNow);


        Assert.True(friendship.Contains(aliceId));
        Assert.True(friendship.Contains(bobId));
    }


    [Fact]
    public void GetOtherUserId_ReturnsCorrectUser()
    {
        var aliceId = Guid.NewGuid();
        var bobId = Guid.NewGuid();

        var friendship = new Friendship(
            Guid.NewGuid(),
            aliceId,
            bobId,
            DateTimeOffset.UtcNow);


        Assert.Equal(
            bobId,
            friendship.GetOtherUserId(aliceId));

        Assert.Equal(
            aliceId,
            friendship.GetOtherUserId(bobId));
    }


    [Fact]
    public void CreateFriendship_WithSameUser_Throws()
    {
        var userId = Guid.NewGuid();


        Assert.Throws<InvalidOperationException>(
            () => new Friendship(
                Guid.NewGuid(),
                userId,
                userId,
                DateTimeOffset.UtcNow));
    }
}
