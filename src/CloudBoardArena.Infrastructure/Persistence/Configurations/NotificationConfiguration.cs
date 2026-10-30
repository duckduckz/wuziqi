namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("Notifications");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Type).IsRequired();
        builder.Property(x => x.Title).HasMaxLength(Notification.MaxTitleLength).IsRequired();
        builder.Property(x => x.Message).HasMaxLength(Notification.MaxMessageLength).IsRequired(false);
        builder.Property(x => x.RelatedEntityId).IsRequired(false);
        builder.Property(x => x.ReadAt).IsRequired(false);
        builder.HasIndex(x => new
        {
            x.UserId,
            x.ReadAt
        });

        builder.HasIndex(x => new
        {
            x.UserId,
            x.CreatedAt
        });

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
    }
}
