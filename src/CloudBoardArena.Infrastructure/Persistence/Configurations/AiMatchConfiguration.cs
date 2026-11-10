namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class AiMatchConfiguration
    : IEntityTypeConfiguration<AiMatch>
{
    public void Configure(
        EntityTypeBuilder<AiMatch> builder)
    {
        builder.ToTable(
            "AiMatches",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_AiMatches_LastMoveNumber",
                    "\"LastMoveNumber\" >= 0 AND " +
                    "\"LastMoveNumber\" <= 225");
            });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Difficulty)
            .IsRequired();

        builder.Property(x => x.Status)
            .IsRequired();

        builder.Property(x => x.Result)
            .IsRequired(false);

        builder.HasIndex(x => new
        {
            x.UserId,
            x.StartedAt
        });

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);


        builder.Property<uint>("Version")
            .IsRowVersion();
    }
}