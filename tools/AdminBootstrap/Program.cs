using CloudBoardArena.Infrastructure.Identity;
using CloudBoardArena.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

const string adminRole = "Admin";

if (args.Length != 1
    || args[0] != "--confirm-grant-admin")
{
    Console.Error.WriteLine(
        "Usage: AdminBootstrap --confirm-grant-admin");

    return 2;
}

// read values from environment variables.
var connectionString =
    Environment.GetEnvironmentVariable(
        "CBA_ADMIN_CONNECTION");

var targetEmail =
    Environment.GetEnvironmentVariable(
        "CBA_ADMIN_EMAIL");

if (string.IsNullOrWhiteSpace(connectionString))
{
    Console.Error.WriteLine(
        "CBA_ADMIN_CONNECTION is required.");

    return 2;
}

if (string.IsNullOrWhiteSpace(targetEmail))
{
    Console.Error.WriteLine(
        "CBA_ADMIN_EMAIL is required.");

    return 2;
}

var services = new ServiceCollection();

services.AddLogging();

// reuse the actual EF Core database context.
services.AddDbContext<ApplicationDbContext>(
    options => options.UseNpgsql(connectionString));

// register identity services needed by this tool.
services
    .AddIdentityCore<ApplicationUser>()
    .AddRoles<IdentityRole<Guid>>()
    .AddEntityFrameworkStores<ApplicationDbContext>();

using var provider = services.BuildServiceProvider();
using var scope = provider.CreateScope();

var userManager = scope.ServiceProvider
    .GetRequiredService<UserManager<ApplicationUser>>();

var roleManager = scope.ServiceProvider
    .GetRequiredService<RoleManager<IdentityRole<Guid>>>();

// find an existing account.
var user = await userManager.FindByEmailAsync(
    targetEmail.Trim());

if (user is null)
{
    Console.Error.WriteLine(
        "The target account does not exist.");

    return 1;
}

// require the seeded admin role.
if (!await roleManager.RoleExistsAsync(adminRole))
{
    Console.Error.WriteLine(
        "Admin role does not exist. Start the API "
        + "and seed the Identity roles first.");

    return 1;
}

// handle repeated execution safely.
if (await userManager.IsInRoleAsync(
    user,
    adminRole))
{
    Console.WriteLine(
        "This account already has the Admin role.");

    return 0;
}

// assign the role
var result = await userManager.AddToRoleAsync(
    user,
    adminRole);

if (!result.Succeeded)
{
    foreach (var error in result.Errors)
    {
        Console.Error.WriteLine(
            $"{error.Code}: {error.Description}");
    }

    return 1;
}

Console.WriteLine(
    $"Admin role granted to existing user: {user.UserName}");

return 0;