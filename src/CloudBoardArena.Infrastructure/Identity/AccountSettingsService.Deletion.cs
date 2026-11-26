namespace CloudBoardArena.Infrastructure.Identity;

public sealed partial class AccountSettingsService
{
    public async Task DeleteAccountAsync(
        string currentPassword,
        string confirmation,
        CancellationToken ct = default)
    {
        if (!_configuration.GetValue<bool>(
                "AccountDeletion:Enabled"))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Account deletion is not currently enabled.");
        }

        if (!string.Equals(
            confirmation,
            "DELETE",
            StringComparison.Ordinal))
        {
            throw AppException.BadRequest(
                ErrorCodes.ValidationFailed,
                "Type DELETE to confirm account deletion.");
        }

        var user = await GetRequiredUserAsync(ct);

        if (await _users.IsInRoleAsync(
                user,
                AppRoles.Admin))
        {
            throw AppException.Forbidden(
                ErrorCodes.Forbidden,
                "Administrator accounts require manual removal.");
        }

        await VerifyPasswordAsync(
            user,
            currentPassword,
            ct);

        await _unitOfWork.ExecuteInTransactionAsync(
            async transactionCt =>
            {
                var userId = user.Id;

                var now = _clock.GetUtcNow();

                await EnsureNoActiveGameAsync(
                    userId,
                    now,
                    transactionCt);

                var profile = await _db.PlayerProfiles
                    .SingleOrDefaultAsync(
                        profile => profile.UserId == userId,
                        transactionCt);

                if (profile is not null)
                {
                    profile.Update(
                        "Deleted player",
                        null,
                        null,
                        now);

                    profile.UpdatePrivacy(
                        false,
                        false,
                        false,
                        false,
                        now);
                }

                await RemovePersonalDataAsync(
                    userId,
                    transactionCt);

                // preserve the user id for shared historical records.
                var anonymousId =
                    $"deleted_{Guid.NewGuid():N}";

                user.UserName = anonymousId;
                user.Email =
                    $"{anonymousId}@deleted.invalid";

                user.EmailConfirmed = false;

                user.PhoneNumber = null;
                user.PhoneNumberConfirmed = false;

                user.PasswordHash = null;
                user.TwoFactorEnabled = false;

                user.LastSeenAt = null;
                user.DeletedAt = now;

                user.SecurityStamp =
                    Guid.NewGuid().ToString("N");

                user.LockoutEnabled = true;
                user.LockoutEnd = now.AddYears(100);

                var result = await _users.UpdateAsync(user);

                EnsureSucceeded(
                    result,
                    "Unable to close account.");

                await _unitOfWork.SaveChangesAsync(
                    transactionCt);
            },
            ct);
    }

    private async Task EnsureNoActiveGameAsync(
        Guid userId,
        DateTimeOffset now,
        CancellationToken ct)
    {
        var inRoom = await _db.RoomPlayers.AnyAsync(
            player =>
                player.UserId == userId
                && player.LeftAt == null,
            ct);

        var hostsRoom = await _db.Rooms.AnyAsync(
            room =>
                room.HostUserId == userId
                && room.Status != RoomStatus.Closed,
            ct);

        var inGame = await _db.Games.AnyAsync(
            game =>
                game.FinishedAt == null
                && (
                    game.BlackPlayerId == userId
                    || game.WhitePlayerId == userId
                ),
            ct);

        var searching = await _db.MatchmakingTickets
            .AnyAsync(
                ticket =>
                    ticket.UserId == userId
                    && ticket.GameId == null
                    && ticket.ExpiresAt > now,
                ct);

        if (inRoom
            || hostsRoom
            || inGame
            || searching)
        {
            throw AppException.Conflict(
                ErrorCodes.ResourceConflict,
                "Leave your room and finish or cancel " +
                "any active multiplayer game or search first.");
        }
    }

    private async Task RemovePersonalDataAsync(
        Guid userId,
        CancellationToken ct)
    {
        await _db.Friendships
            .Where(friendship =>
                friendship.UserAId == userId
                || friendship.UserBId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.FriendRequests
            .Where(request =>
                request.SenderUserId == userId
                || request.ReceiverUserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.UserBlocks
            .Where(block =>
                block.BlockerUserId == userId
                || block.BlockedUserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.GameInvites
            .Where(invite =>
                invite.InviterUserId == userId
                || invite.InviteeUserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.Notifications
            .Where(notification =>
                notification.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.MatchmakingTickets
            .Where(ticket =>
                ticket.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.PlayerAchievements
            .Where(achievement =>
                achievement.UserId == userId)
            .ExecuteDeleteAsync(ct);

        // ai moves are removed through the existing cascade.
        await _db.AiMatches
            .Where(match =>
                match.UserId == userId)
            .ExecuteDeleteAsync(ct);

        // remove refresh token replacement references.
        await _db.RefreshTokens
            .Where(token =>
                token.UserId == userId)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(
                    token => token.ReplacedByTokenId,
                    (Guid?)null),
                ct);

        await _db.RefreshTokens
            .Where(token =>
                token.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.UserClaims
            .Where(claim => claim.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.UserLogins
            .Where(login => login.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.UserTokens
            .Where(token => token.UserId == userId)
            .ExecuteDeleteAsync(ct);

        await _db.UserRoles
            .Where(role => role.UserId == userId)
            .ExecuteDeleteAsync(ct);
    }
}