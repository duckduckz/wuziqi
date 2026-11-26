namespace CloudBoardArena.Application.Settings.Services;

public sealed class ProfilePrivacyService
    : IProfilePrivacyService
{
    private readonly IPlayerRepository _players;
    private readonly ICurrentUser _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public ProfilePrivacyService(
        IPlayerRepository players,
        ICurrentUser currentUser,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _players = players;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<ProfilePrivacySettings> GetAsync(
        CancellationToken ct = default)
    {
        var profile = await GetProfileAsync(ct);

        return MapSettings(profile);
    }

    public async Task<ProfilePrivacySettings> UpdateAsync(
        ProfilePrivacySettings settings,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(settings);

        var profile = await GetProfileAsync(ct);

        profile.UpdatePrivacy(
            settings.ShowBio,
            settings.ShowJoinedDate,
            settings.ShowMatchHistory,
            settings.ShowRatingHistory,
            _clock.GetUtcNow());

        await _unitOfWork.SaveChangesAsync(ct);

        return MapSettings(profile);
    }

    private async Task<PlayerProfile> GetProfileAsync(
        CancellationToken ct)
    {
        if (!_currentUser.IsAuthenticated
            || _currentUser.UserId == Guid.Empty
            || (!_currentUser.IsInRole(AppRoles.Player)
                && !_currentUser.IsInRole(AppRoles.Admin)))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "A registered player account is required.");
        }

        var profile = await _players.GetProfileAsync(
            _currentUser.UserId,
            ct);

        return profile
            ?? throw AppException.NotFound(
                ErrorCodes.UserNotFound,
                "Player profile was not found.");
    }

    private static ProfilePrivacySettings MapSettings(
        PlayerProfile profile)
    {
        return new ProfilePrivacySettings(
            profile.ShowBio,
            profile.ShowJoinedDate,
            profile.ShowMatchHistory,
            profile.ShowRatingHistory);
    }
}