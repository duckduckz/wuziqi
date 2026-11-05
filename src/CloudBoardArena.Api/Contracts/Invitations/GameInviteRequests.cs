namespace CloudBoardArena.Api.Contracts.Invitations;

public sealed class SendGameInviteRequest
{
    public Guid RoomId { get; set; }

    public Guid InviteeUserId { get; set; }
}
