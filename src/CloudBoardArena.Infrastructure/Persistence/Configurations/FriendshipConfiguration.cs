using System.Security.Cryptography.X509Certificates;

namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class FriendshipConfiguration : IEntityTypeConfiguration<Friendship>
{
    public void Configure(EntityTypeBuilder<Friendship> builder)
    {
        builder.ToTable(
            "Friendships",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_Friendships_DifferentUsers",
                    "\"UserAId\" <>)\"UserBId\"");
            }
        );

        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new
        {
            x.UserAId,
            x.UserBId
        }).IsUnique();

        builder.HasIndex(x => x.UserAId);
        builder.HasIndex(x => x.UserBId);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserAId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserBId).OnDelete(DeleteBehavior.Restrict);
    }

}
