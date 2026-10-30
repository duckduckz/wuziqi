namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PlayerRatingConfiguration
    : IEntityTypeConfiguration<PlayerRating>
{
    public void Configure(
        EntityTypeBuilder<PlayerRating> builder)
    {
        builder.ToTable("PlayerRatings");

        builder.HasKey(x => x.UserId);

        builder.Property(x => x.Rating)
            .IsRequired();

        builder.Property(x => x.UpdatedAt)
            .IsRequired();

        builder.HasIndex(x => x.Rating);

        builder.HasOne<ApplicationUser>()
            .WithOne()
            .HasForeignKey<PlayerRating>(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
