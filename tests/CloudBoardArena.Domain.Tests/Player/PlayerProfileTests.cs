using CloudBoardArena.Domain.Player;

namespace CloudBoardArena.Domain.Tests.Player;

public sealed class PlayerProfileTests
{
    [Fact]
    public void CreateProfile_NormalizesDisplayName()
    {
        var profile = new PlayerProfile(
            Guid.NewGuid(),
            "  GomokuMaster  ",
            DateTimeOffset.UtcNow);


        Assert.Equal(
            "GomokuMaster",
            profile.DisplayName);
    }


    [Fact]
    public void UpdateProfile_UpdatesProvidedValues()
    {
        var now = DateTimeOffset.UtcNow;

        var profile = new PlayerProfile(
            Guid.NewGuid(),
            "OriginalName",
            now);


        profile.Update(
            "NewName",
            "I love Gomoku",
            "https://example.com/avatar.png",
            now.AddMinutes(1));


        Assert.Equal(
            "NewName",
            profile.DisplayName);

        Assert.Equal(
            "I love Gomoku",
            profile.Bio);

        Assert.Equal(
            "https://example.com/avatar.png",
            profile.AvatarUrl);

        Assert.Equal(
            now.AddMinutes(1),
            profile.UpdatedAt);
    }


    [Fact]
    public void UpdateProfile_EmptyOptionalTextClearsValues()
    {
        var now = DateTimeOffset.UtcNow;

        var profile = new PlayerProfile(
            Guid.NewGuid(),
            "PlayerOne",
            now);


        profile.Update(
            "PlayerOne",
            "Some bio",
            "https://example.com/avatar.png",
            now);


        profile.Update(
            "PlayerOne",
            "",
            "",
            now.AddMinutes(1));


        Assert.Null(profile.Bio);
        Assert.Null(profile.AvatarUrl);
    }


    [Fact]
    public void UpdateProfile_RejectsDisplayNameTooLong()
    {
        var profile = new PlayerProfile(
            Guid.NewGuid(),
            "PlayerOne",
            DateTimeOffset.UtcNow);


        var invalidName =
            new string(
                'A',
                PlayerProfile.MaxDisplayNameLength + 1);


        Assert.Throws<ArgumentException>(
            () => profile.Update(
                invalidName,
                "",
                "",
                DateTimeOffset.UtcNow));
    }
}
