namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PlayerAchievementConfiguration
    : IEntityTypeConfiguration<PlayerAchievement>
{
    public void Configure(
        EntityTypeBuilder<PlayerAchievement> builder)
    {
        builder.ToTable("PlayerAchievements");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Code).IsRequired();

        builder.HasIndex(x => new
        {
            x.UserId,
            x.Code
        }).IsUnique();

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}