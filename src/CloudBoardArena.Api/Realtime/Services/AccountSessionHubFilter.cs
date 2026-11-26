namespace CloudBoardArena.Api.Realtime.Services;

public sealed class AccountSessionHubFilter : IHubFilter
{
    public async ValueTask<object?> InvokeMethodAsync(
        HubInvocationContext context,
        Func<HubInvocationContext, ValueTask<object?>> next)
    {
        var db = context.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var valid = await AccountSessionVersion
            .IsValidAsync(
                db,
                context.Context.User,
                context.Context.ConnectionAborted);

        if (!valid)
        {
            context.Context.Abort();

            throw new HubException(
                "Account session is no longer valid.");
        }

        return await next(context);
    }
}