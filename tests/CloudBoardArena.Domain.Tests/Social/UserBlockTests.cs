using CloudBoardArena.Domain.Social;

namespace CloudBoardArena.Domain.Tests.Social;

public sealed class UserBlockTests
{
    [Fact]
    public void DifferentUsers_CanCreateBlock()
    {
        var blockerUserId = Guid.NewGuid();
        var blockedUserId = Guid.NewGuid();

        var userBlock = new UserBlock(
            Guid.NewGuid(),
            blockerUserId,
            blockedUserId,
            DateTimeOffset.UtcNow
        );

        Assert.Equal(
            blockerUserId,
            userBlock.BlockerUserId
        );

        Assert.Equal(
            blockedUserId,
            userBlock.BlockedUserId
        );
    }

    [Fact]
    public void User_CannotBlockThemselves()
    {
        var userId = Guid.NewGuid();
        Assert.Throws<InvalidOperationException>(
            () => new UserBlock(
                Guid.NewGuid(),
                userId,
                userId,
                DateTimeOffset.UtcNow
            )
        );
    }
}
