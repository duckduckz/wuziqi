using System.Security.Cryptography.X509Certificates;

namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class UserBlockConfiguration : IEntityTypeConfiguration<UserBlock>
{
    public void Configure(EntityTypeBuilder<UserBlock> builder)
    {
        builder.ToTable("UserBlocks",
        table =>
        {
            table.HasCheckConstraint(
                "CK_UserBlocks_DifferentUsers",
                "\"BlockerUserId\" <> \"BlockedUserId\"");
        });

        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new
        {
            x.BlockedUserId,
            x.BlockerUserId
        }).IsUnique();

        builder.HasIndex(x => x.BlockerUserId);
        builder.HasIndex(x => x.BlockedUserId);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.BlockerUserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.BlockedUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
