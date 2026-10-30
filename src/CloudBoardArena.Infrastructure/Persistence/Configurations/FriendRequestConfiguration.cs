namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class FriendRequestConfiguration : IEntityTypeConfiguration<FriendRequest>
{
    public void Configure(EntityTypeBuilder<FriendRequest> builder)
    {
        builder.ToTable(
            "FriendRequests",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_FriendRequests_DifferentUsers",
                    "\"SenderUserId\" <> \"ReceiverUserId\""
                );
            }
        );

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Status).IsRequired();
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.RespondedAt).IsRequired(false);
        builder.HasIndex(x => x.SenderUserId);
        builder.HasIndex(x => new
        {
            x.ReceiverUserId,
            x.Status
        });

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.SenderUserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.ReceiverUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
