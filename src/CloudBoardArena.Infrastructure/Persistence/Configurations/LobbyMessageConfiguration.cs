namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class LobbyMessageConfiguration : IEntityTypeConfiguration<LobbyMessage>
{
    public void Configure(EntityTypeBuilder<LobbyMessage> builder)
    {
        builder.ToTable("LobbyMessages");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Content).HasMaxLength(LobbyMessage.MaxContentLength).IsRequired();
        builder.HasIndex(x => x.CreatedAt);
        builder.HasIndex(x => x.SenderUserId);
        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.SenderUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
