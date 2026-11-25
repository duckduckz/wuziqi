namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class GameConfiguration
    : IEntityTypeConfiguration<Game>
{
    public void Configure(
        EntityTypeBuilder<Game> builder)
    {
        builder.ToTable(
            "Games",
            table =>
            {
                table.HasCheckConstraint(
                    "CK_Games_DifferentPlayers",
                    "\"BlackPlayerId\" <> \"WhitePlayerId\"");

                table.HasCheckConstraint(
                    "CK_Games_LastMoveNumber",
                    "\"LastMoveNumber\" >= 0 AND \"LastMoveNumber\" <= 225");
            });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Status)
            .IsRequired();

        builder.Property(x => x.Result)
            .IsRequired(false);

        builder.Property(x => x.CurrentTurnUserId)
            .IsRequired(false);

        builder.Property(x => x.WinnerUserId)
            .IsRequired(false);

        builder.HasIndex(x => x.RoomId);
        builder.HasIndex(x=> x.RoomId, "IX_Games_OneActivePerRoom")
            .IsUnique()
            .HasFilter("\"Status\" = 0");
        

        builder.HasIndex(x => x.BlackPlayerId);

        builder.HasIndex(x => x.WhitePlayerId);

        builder.HasIndex(x => x.Status);

        builder.HasOne<Room>()
            .WithMany()
            .HasForeignKey(x => x.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.BlackPlayerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.WhitePlayerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.CurrentTurnUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.WinnerUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Property<uint>("Version")
            .IsRowVersion();

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.PendingDrawOfferedByUserId)
            .OnDelete(DeleteBehavior.Restrict);


        builder.Property(x => x.IsCasual)
            .IsRequired()
            .HasDefaultValue(false);

    }
}
