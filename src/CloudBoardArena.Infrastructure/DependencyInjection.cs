using Microsoft.Extensions.Configuration;

namespace CloudBoardArena.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("connection string 'defaultconnection' was not found");

        services.AddDbContext<ApplicationDbContext>(
            options =>
            {
                options.UseNpgsql(connectionString);
            }
        );

        services.AddScoped<IUnitOfWork, UnitOfWork>();

        return services;
    }
}
