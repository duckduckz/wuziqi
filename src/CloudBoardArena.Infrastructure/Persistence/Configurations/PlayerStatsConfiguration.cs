namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PlayerStatsConfiguration
    : IEntityTypeConfiguration<PlayerStats>
{
    public void Configure(
        EntityTypeBuilder<PlayerStats> builder)
    {
        builder.ToTable(
            "PlayerStats",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_PlayerStats_NonNegative",
                    "\"GamesPlayed\" >= 0 " +
                    "AND \"Wins\" >= 0 " +
                    "AND \"Losses\" >= 0 " +
                    "AND \"Draws\" >= 0");

                table.HasCheckConstraint(
                    "CK_PlayerStats_TotalMatches",
                    "\"GamesPlayed\" = \"Wins\" + \"Losses\" + \"Draws\"");
            });

        builder.HasKey(x => x.UserId);

        builder.HasOne<ApplicationUser>()
            .WithOne()
            .HasForeignKey<PlayerStats>(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
