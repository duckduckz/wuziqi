namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class ConversationConfiguration : IEntityTypeConfiguration<Conversation>
{
    public void Configure(EntityTypeBuilder<Conversation> builder)
    {
        builder.ToTable("Conversations",
        table =>
        {
            table.HasCheckConstraint(
                "CK_Conversations_DifferentUsers",
                "\"UserAId\" <> \"UserBId\"");
        });

        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new
        {
            x.UserAId,
            x.UserBId
        }).IsUnique();

        builder.HasIndex(x => x.UserAId);
        builder.HasIndex(x => x.UserBId);
        builder.HasIndex(x => x.LastMessageAt);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserAId).OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserBId).OnDelete(DeleteBehavior.Restrict);
    }
}
