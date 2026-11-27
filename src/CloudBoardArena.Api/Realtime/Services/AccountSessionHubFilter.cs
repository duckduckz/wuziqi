namespace CloudBoardArena.Api.Realtime.Services;

public sealed class AccountSessionHubFilter : IHubFilter
{
    public async ValueTask<object?> InvokeMethodAsync(
        HubInvocationContext context,
        Func<HubInvocationContext, ValueTask<object?>> next)
    {
        var registry = context.ServiceProvider
            .GetRequiredService<ConnectionRegistry>();

        // limit repeated hub invocations before accessing the database
        if (!registry.TryConsumeHubCall(
                context.Context.ConnectionId))
        {
            throw new HubException(
                "Too many realtime subscription calls. " +
                "Please retry shortly.");
        }

        var db = context.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        // verify that the account session is still valid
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
