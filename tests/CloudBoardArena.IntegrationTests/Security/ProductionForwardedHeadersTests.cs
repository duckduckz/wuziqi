using CloudBoardArena.Api.Extensions;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace CloudBoardArena.IntegrationTests.Security;

public sealed class ProductionForwardedHeadersTests
{
    private static ServiceProvider CreateServices(
        string? proxyAddress)
    {
        var configuration =
            new ConfigurationBuilder()
                .AddInMemoryCollection(
                    new Dictionary<string, string?>
                    {
                        ["ReverseProxy:KnownProxy"] =
                            proxyAddress
                    })
                .Build();

        var services = new ServiceCollection();

        services.AddProductionForwardedHeaders(
            configuration);

        return services.BuildServiceProvider();
    }


    [Fact]
    public void MissingProxyAddress_IsRejected()
    {
        Assert.Throws<InvalidOperationException>(
            () => CreateServices(null));
    }


    [Fact]
    public void InvalidProxyAddress_IsRejected()
    {
        Assert.Throws<InvalidOperationException>(
            () => CreateServices("invalid-address"));
    }


    [Fact]
    public void Configuration_TrustsOnlyConfiguredProxy()
    {
        using var services =
            CreateServices("172.30.80.10");

        var options = services
            .GetRequiredService<
                IOptions<ForwardedHeadersOptions>>()
            .Value;

        Assert.Equal(
            ForwardedHeaders.XForwardedFor |
            ForwardedHeaders.XForwardedProto,
            options.ForwardedHeaders);

        Assert.Equal(
            1,
            options.ForwardLimit);

        Assert.Empty(
            options.KnownIPNetworks);

        var proxy =
            Assert.Single(options.KnownProxies);

        Assert.Equal(
            IPAddress.Parse("172.30.80.10"),
            proxy);
    }


    [Theory]
    [InlineData(
        "172.30.80.10",
        "https",
        "203.0.113.25")]
    [InlineData(
        "172.30.80.20",
        "http",
        "172.30.80.20")]
    public async Task ForwardedHeaders_RespectProxyTrust(
        string remoteAddress,
        string expectedScheme,
        string expectedClientAddress)
    {
        using var services =
            CreateServices("172.30.80.10");

        var options = services
            .GetRequiredService<
                IOptions<ForwardedHeadersOptions>>();

        var context = new DefaultHttpContext();

        context.Connection.RemoteIpAddress =
            IPAddress.Parse(remoteAddress);

        context.Request.Scheme = "http";

        context.Request.Headers["X-Forwarded-For"] =
            "203.0.113.25";

        context.Request.Headers["X-Forwarded-Proto"] =
            "https";

        var middleware = new ForwardedHeadersMiddleware(
            _ => Task.CompletedTask,
            NullLoggerFactory.Instance,
            options);

        await middleware.Invoke(context);

        Assert.Equal(
            expectedScheme,
            context.Request.Scheme);

        Assert.Equal(
            IPAddress.Parse(expectedClientAddress),
            context.Connection.RemoteIpAddress);
    }
}
