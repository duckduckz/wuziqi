namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PlayerProfileConfiguration
    : IEntityTypeConfiguration<PlayerProfile>
{
    public void Configure(
        EntityTypeBuilder<PlayerProfile> builder)
    {
        builder.ToTable("PlayerProfiles");

        builder.HasKey(x => x.UserId);

        builder.Property(x => x.DisplayName)
            .HasMaxLength(PlayerProfile.MaxDisplayNameLength)
            .IsRequired(false);

        builder.Property(x => x.AvatarUrl)
            .HasMaxLength(PlayerProfile.MaxAvatarUrlLength)
            .IsRequired(false);

        builder.Property(x => x.Bio)
            .HasMaxLength(PlayerProfile.MaxBioLength)
            .IsRequired(false);

        builder.Property(x => x.CreatedAt)
            .IsRequired();

        builder.Property(x => x.UpdatedAt)
            .IsRequired(false);

        builder.HasOne<ApplicationUser>()
            .WithOne()
            .HasForeignKey<PlayerProfile>(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
