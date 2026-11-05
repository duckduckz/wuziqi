using CloudBoardArena.Domain.Notifications;

namespace CloudBoardArena.Domain.Tests.Notifications;

public sealed class GameInviteTests
{
    private readonly DateTimeOffset _createdAt =
        new(2026, 11, 5, 10, 0, 0, TimeSpan.Zero);

    private GameInvite CreateInvite()
    {
        return new GameInvite(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            _createdAt,
            _createdAt.AddMinutes(30));
    }

    [Fact]
    public void NewInvite_StartsPending()
    {
        var invite = CreateInvite();

        Assert.Equal(
            GameInviteStatus.Pending,
            invite.Status);

        Assert.Null(invite.RespondedAt);
    }

    [Fact]
    public void Accept_BeforeExpiration_Succeeds()
    {
        var invite = CreateInvite();

        invite.Accept(_createdAt.AddMinutes(10));

        Assert.Equal(
            GameInviteStatus.Accepted,
            invite.Status);

        Assert.NotNull(invite.RespondedAt);
    }

    [Fact]
    public void Decline_UpdatesStatus()
    {
        var invite = CreateInvite();

        invite.Decline(_createdAt.AddMinutes(5));

        Assert.Equal(
            GameInviteStatus.Declined,
            invite.Status);
    }

    [Fact]
    public void Cancel_UpdatesStatus()
    {
        var invite = CreateInvite();

        invite.Cancel(_createdAt.AddMinutes(5));

        Assert.Equal(
            GameInviteStatus.Cancelled,
            invite.Status);
    }

    [Fact]
    public void ExpiredInvite_CannotBeAccepted()
    {
        var invite = CreateInvite();

        Assert.True(
            invite.IsExpired(_createdAt.AddMinutes(30)));

        Assert.Throws<InvalidOperationException>(() =>
            invite.Accept(_createdAt.AddMinutes(31)));
    }

    [Fact]
    public void Expire_ChangesStatus()
    {
        var invite = CreateInvite();

        invite.Expire(_createdAt.AddMinutes(30));

        Assert.Equal(
            GameInviteStatus.Expired,
            invite.Status);
    }

    [Fact]
    public void AcceptedInvite_CannotBeAcceptedAgain()
    {
        var invite = CreateInvite();

        invite.Accept(_createdAt.AddMinutes(5));

        Assert.Throws<InvalidOperationException>(() =>
            invite.Accept(_createdAt.AddMinutes(6)));
    }

    [Fact]
    public void CannotExpireBeforeDeadline()
    {
        var invite = CreateInvite();

        Assert.Throws<InvalidOperationException>(() =>
            invite.Expire(_createdAt.AddMinutes(20)));
    }
}
