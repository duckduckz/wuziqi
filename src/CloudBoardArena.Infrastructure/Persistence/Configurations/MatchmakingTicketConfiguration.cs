namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class MatchmakingTicketConfiguration
    : IEntityTypeConfiguration<MatchmakingTicket>
{
    public void Configure(
        EntityTypeBuilder<MatchmakingTicket> builder)
    {
        builder.ToTable("MatchmakingTickets");

        builder.HasKey(x => x.UserId);

        builder.Property(x => x.StartedAt)
            .IsRequired();

        builder.Property(x => x.ExpiresAt)
            .IsRequired();

        builder.Property(x => x.RoomId)
            .IsRequired(false);

        builder.Property(x => x.GameId)
            .IsRequired(false);

        builder.HasIndex(x => new
        {
            x.ExpiresAt,
            x.StartedAt
        });

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}