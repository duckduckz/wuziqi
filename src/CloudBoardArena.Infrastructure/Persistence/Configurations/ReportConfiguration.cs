namespace CloudBoardArena.Infrastructure.Persistence.Configurations;

public sealed class ReportConfiguration
    : IEntityTypeConfiguration<Report>
{
    public void Configure(
        EntityTypeBuilder<Report> builder)
    {
        builder.ToTable("Reports");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.TargetType)
            .IsRequired();

        builder.Property(x => x.Reason)
            .HasMaxLength(Report.MaxReasonLength)
            .IsRequired();

        builder.Property(x => x.Status)
            .IsRequired();

        builder.Property(x => x.ReviewedAt)
            .IsRequired(false);

        builder.Property(x => x.ResolvedAt)
            .IsRequired(false);

        builder.Property(x => x.ReviewedByUserId)
            .IsRequired(false);

        builder.HasIndex(x => new
        {
            x.Status,
            x.CreatedAt
        });

        builder.HasIndex(x => new
        {
            x.TargetType,
            x.TargetEntityId
        });

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.ReporterUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.ReviewedByUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
