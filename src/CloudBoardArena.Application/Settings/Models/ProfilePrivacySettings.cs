namespace CloudBoardArena.Application.Settings.Models;

public sealed record ProfilePrivacySettings(
    bool ShowBio,
    bool ShowJoinedDate,
    bool ShowMatchHistory,
    bool ShowRatingHistory);