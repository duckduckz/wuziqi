namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PlayerRatingHistoryConfiguration
    : IEntityTypeConfiguration<PlayerRatingHistory>
{
    public void Configure(
        EntityTypeBuilder<PlayerRatingHistory> builder)
    {
        builder.ToTable("PlayerRatingHistories");

        builder.HasKey(x => x.Id);

        //player can receive only one rating entry per game.
        builder.HasIndex(x => new
        {
            x.GameId,
            x.UserId
        }).IsUnique();

        builder.HasIndex(x => new
        {
            x.UserId,
            x.ChangedAt
        });

        builder.HasOne<Game>()
            .WithMany()
            .HasForeignKey(x => x.GameId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}