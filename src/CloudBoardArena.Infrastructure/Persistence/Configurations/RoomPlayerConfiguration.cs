namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class RoomPlayerConfiguration
    : IEntityTypeConfiguration<RoomPlayer>
{
    public void Configure(
        EntityTypeBuilder<RoomPlayer> builder)
    {
        builder.ToTable("RoomPlayers");

        builder.HasKey(x => x.Id);

        builder.HasIndex(x => new
        {
            x.RoomId,
            x.LeftAt
        });

        builder.HasIndex(x => new
        {
            x.UserId,
            x.LeftAt
        });

        builder.HasIndex(x => new
        {
            x.RoomId,
            x.UserId
        })
        .IsUnique()
        .HasFilter("\"LeftAt\" IS NULL");

        builder.HasOne<Room>()
            .WithMany()
            .HasForeignKey(x => x.RoomId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.UserId)
            .IsUnique()
            .HasFilter("\"LeftAt\" IS NULL ")
            .HasDatabaseName("UX_RoomPlayers_OneActiveRoomPerUser");
    }
}
