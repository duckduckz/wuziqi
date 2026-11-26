namespace CloudBoardArena.Application.Settings.Abstractions;

public interface IProfilePrivacyService
{
    Task<ProfilePrivacySettings> GetAsync(
        CancellationToken ct = default);

    Task<ProfilePrivacySettings> UpdateAsync(
        ProfilePrivacySettings settings,
        CancellationToken ct = default);
}