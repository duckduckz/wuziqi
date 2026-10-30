namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class MoveConfiguration
    : IEntityTypeConfiguration<Move>
{
    public void Configure(
        EntityTypeBuilder<Move> builder)
    {
        builder.ToTable(
            "Moves",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_Moves_Row",
                    "\"Row\" >= 0 AND \"Row\" <= 14");

                table.HasCheckConstraint(
                    "CK_Moves_Column",
                    "\"Column\" >= 0 AND \"Column\" <= 14");

                table.HasCheckConstraint(
                    "CK_Moves_MoveNumber",
                    "\"MoveNumber\" >= 1 AND \"MoveNumber\" <= 225");
            });

        builder.HasKey(x => x.Id);

        builder.HasIndex(x => new
        {
            x.GameId,
            x.Row,
            x.Column
        })
        .IsUnique();

        builder.HasIndex(x => new
        {
            x.GameId,
            x.MoveNumber
        })
        .IsUnique();

        builder.HasIndex(x => x.PlayerUserId);

        builder.HasOne<Game>()
            .WithMany()
            .HasForeignKey(x => x.GameId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.PlayerUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
