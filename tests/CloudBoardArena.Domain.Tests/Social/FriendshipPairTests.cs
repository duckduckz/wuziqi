using CloudBoardArena.Domain.Social;

namespace CloudBoardArena.Domain.Tests.Social;

public sealed class FriendshipPairTests
{
    [Fact]
    public void Normalize_AlwaysReturnsSameOrder()
    {
        var smallerId = Guid.Parse(
            "00000000-0000-0000-0000-000000000001"
        );

        var largerId = Guid.Parse(
            "00000000-0000-0000-0000-000000000002"
        );

        var firstPair = FriendshipPair.Normalize(
            smallerId,
            largerId
        );

        var secondPair = FriendshipPair.Normalize(
            largerId,
            smallerId
        );

        Assert.Equal(
            smallerId,
            firstPair.UserAId
        );

        Assert.Equal(
            largerId,
            firstPair.UserBId
        );

        Assert.Equal(
            firstPair.UserAId,
            secondPair.UserAId
        );

        Assert.Equal(
            firstPair.UserBId,
            secondPair.UserBId);
    }

    [Fact]
    public void Normalize_SameUser_Throws()
    {
        var userId = Guid.NewGuid();

        Assert.Throws<InvalidOperationException>(
            () => FriendshipPair.Normalize(
                userId,
                userId
            )
        );
    }

    [Fact]
    public void Contains_UserInPair_ReturnsTrue()
    {
        var firstUserId = Guid.NewGuid();
        var secondUserId = Guid.NewGuid();

        var pair = FriendshipPair.Normalize(
            firstUserId,
            secondUserId);


        Assert.True(pair.Contains(firstUserId));
        Assert.True(pair.Contains(secondUserId));
    }

    [Fact]
    public void Contains_UserNotInPair_ReturnsFalse()
    {
        var pair = FriendshipPair.Normalize(
            Guid.NewGuid(),
            Guid.NewGuid()
        );

        var otherUserId = Guid.NewGuid();

        Assert.False(pair.Contains(otherUserId));
    }

    [Fact]
    public void GetOtherUserId_ReturnsOtherUser()
    {
        var aliceId = Guid.NewGuid();
        var yayaId = Guid.NewGuid();

        var pair = FriendshipPair.Normalize(
            aliceId,
            yayaId
        );

        Assert.Equal(
            yayaId,
            pair.GetOtherUserId(aliceId)
        );

        Assert.Equal(
            aliceId,
            pair.GetOtherUserId(yayaId)
        );
    }

    [Fact]
    public void GetOtherUserId_UserOutsidePair_Throws()
    {
        var pair = FriendshipPair.Normalize(
            Guid.NewGuid(),
            Guid.NewGuid()
        );

        Assert.Throws<InvalidOperationException>(
            () => pair.GetOtherUserId(
                Guid.NewGuid()
            )
        );
    }
}
