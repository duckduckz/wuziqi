namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class GameMessageConfiguration : IEntityTypeConfiguration<GameMessage>
{
    public void Configure(EntityTypeBuilder<GameMessage> builder)
    {
        builder.ToTable("GameMessages");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Content).HasMaxLength(GameMessage.MaxContentLength).IsRequired();
        builder.HasIndex(x => new
        {
            x.GameId,
            x.CreatedAt
        });

        builder.HasOne<Game>().WithMany().HasForeignKey(x => x.GameId).OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.SenderUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
