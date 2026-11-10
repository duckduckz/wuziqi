namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class RoomMessageConfiguration : IEntityTypeConfiguration<RoomMessage>
{
    public void Configure(
        EntityTypeBuilder<RoomMessage> builder
    )
    {
        builder.ToTable("RoomMessages");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Content)
            .HasMaxLength(RoomMessage.MaxContentLength)
            .IsRequired();

        // history lookup for one room
        builder.HasIndex(x => new
        {
            x.RoomId,
            x.CreatedAt,
            x.Id
        });

        builder.HasOne<Room>()
            .WithMany()
            .HasForeignKey(x => x.RoomId)
            .OnDelete(DeleteBehavior.Cascade);
        
        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.SenderUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}