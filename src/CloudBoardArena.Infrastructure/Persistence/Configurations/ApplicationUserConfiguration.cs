namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class ApplicationUserConfiguration : IEntityTypeConfiguration<ApplicationUser>
{
    public void Configure(
        EntityTypeBuilder<ApplicationUser> builder
    )
    {
        builder.ToTable("AspNetUsers");
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.LastSeenAt).IsRequired(false);
        builder.HasIndex(x => x.LastSeenAt);
    }
}
