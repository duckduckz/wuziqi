namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class PrivateMessageConfiguration : IEntityTypeConfiguration<PrivateMessage>
{
    public void Configure(EntityTypeBuilder<PrivateMessage> builder)
    {
        builder.ToTable("PrivateMessages");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Content).HasMaxLength(PrivateMessage.MaxContentLength).IsRequired();

        builder.HasIndex(x => new
        {
            x.ConversationId,
            x.CreatedAt
        });

        builder.HasIndex(x => x.SenderUserId);
        builder.HasIndex(x => x.ReadAt);
        builder.HasOne<Conversation>().WithMany().HasForeignKey(x => x.ConversationId).OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.SenderUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
