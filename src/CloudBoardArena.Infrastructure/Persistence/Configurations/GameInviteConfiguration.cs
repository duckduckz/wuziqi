using System.Net.Http.Headers;

namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class GameInviteConfiguration : IEntityTypeConfiguration<GameInvite>
{
    public void Configure(EntityTypeBuilder<GameInvite> builder)
    {
        builder.ToTable(
            "GameInvites",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_GameInvites_DifferentUsers",
                    "\"InviterUserId\" <> \"InviteeUserId\""
                );
            }
        );
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Status).IsRequired();
        builder.Property(x => x.RespondedAt).IsRequired(false);
        builder.Property(x => x.ExpiresAt).IsRequired(false);

        builder.HasIndex(x => new
        {
            x.InviteeUserId,
            x.Status
        });

        builder.HasIndex(x => new
        {
            x.RoomId,
            x.Status
        });

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.InviterUserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.InviteeUserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Room>().WithMany().HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.Restrict);
    }
}
