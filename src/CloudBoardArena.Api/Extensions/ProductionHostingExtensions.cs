namespace CloudBoardArena.Api.Extensions;

public static class ProductionHostingExtensions
{
    public static IServiceCollection AddProductionForwardedHeaders(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var proxyAddress =
            configuration["ReverseProxy:KnownProxy"];

        if (!IPAddress.TryParse(
                proxyAddress,
                out var proxyIp))
        {
            throw new InvalidOperationException(
                "Production reverse proxy address is not configured.");
        }

        // accept forwarded headers only from the configured proxy
        services.Configure<ForwardedHeadersOptions>(
            options =>
            {
                options.ForwardedHeaders =
                    ForwardedHeaders.XForwardedFor |
                    ForwardedHeaders.XForwardedProto;

                options.ForwardLimit = 1;

                options.KnownProxies.Clear();
                options.KnownIPNetworks.Clear();

                options.KnownProxies.Add(proxyIp);
            });

        return services;
    }


    public static IServiceCollection AddProductionDataProtection(
        this IServiceCollection services)
    {
        // persist identity token protection keys across restarts
        services
            .AddDataProtection()
            .SetApplicationName("CloudBoardArena")
            .PersistKeysToFileSystem(
                new DirectoryInfo("/app/keys"));

        return services;
    }
}
