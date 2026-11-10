namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class AiMoveConfiguration
    : IEntityTypeConfiguration<AiMove>
{
    public void Configure(
        EntityTypeBuilder<AiMove> builder)
    {
        builder.ToTable(
            "AiMoves",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_AiMoves_Row",
                    "\"Row\" >= 0 AND \"Row\" <= 14");

                table.HasCheckConstraint(
                    "CK_AiMoves_Column",
                    "\"Column\" >= 0 AND \"Column\" <= 14");

                table.HasCheckConstraint(
                    "CK_AiMoves_MoveNumber",
                    "\"MoveNumber\" >= 1 AND " +
                    "\"MoveNumber\" <= 225");
            });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.IsBot)
            .IsRequired();

        // Prevent duplicate move numbers.
        builder.HasIndex(x => new
        {
            x.AiMatchId,
            x.MoveNumber
        }).IsUnique();

        // Prevent two stones in the same cell.
        builder.HasIndex(x => new
        {
            x.AiMatchId,
            x.Row,
            x.Column
        }).IsUnique();

        builder.HasOne<AiMatch>()
            .WithMany()
            .HasForeignKey(x => x.AiMatchId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}