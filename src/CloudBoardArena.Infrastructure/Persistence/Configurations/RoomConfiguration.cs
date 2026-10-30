namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class RoomConfiguration
    : IEntityTypeConfiguration<Room>
{
    public void Configure(
        EntityTypeBuilder<Room> builder)
    {
        builder.ToTable("Rooms");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name)
            .HasMaxLength(Room.MaxNameLength)
            .IsRequired();

        builder.Property(x => x.PasswordHash)
            .HasMaxLength(Room.MaxPasswordHashLength)
            .IsRequired(false);

        builder.Property(x => x.Visibility)
            .IsRequired();

        builder.Property(x => x.Status)
            .IsRequired();

        builder.Property(x => x.AllowSpectators)
            .IsRequired()
            .HasDefaultValue(true);

        builder.HasIndex(x => x.HostUserId);

        builder.HasIndex(x => new
        {
            x.Status,
            x.Visibility
        });

        builder.HasIndex(x => x.CreatedAt);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.HostUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Property<uint>("Version")
            .IsRowVersion();
    }
}
