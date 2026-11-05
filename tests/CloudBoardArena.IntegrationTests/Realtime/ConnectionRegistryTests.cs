using CloudBoardArena.Api.Realtime.Services;
using CloudBoardArena.Application.Common.Models;

namespace CloudBoardArena.IntegrationTests.Realtime;

public sealed class ConnectionRegistryTests
{
    [Fact]
    public async Task OneConnection_ReportsOnline()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var userId = Guid.NewGuid();

        registry.Connect("connection-1", userId);

        var snapshot = await registry.GetStatusAsync(
            userId);

        Assert.Equal(
            PresenceStatus.Online,
            snapshot.Status);
    }

    [Fact]
    public async Task MultipleConnections_DoNotGoOfflineEarly()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var userId = Guid.NewGuid();

        registry.Connect("tab-1", userId);
        registry.Connect("tab-2", userId);

        registry.Disconnect("tab-1");

        var snapshot = await registry.GetStatusAsync(
            userId);

        Assert.Equal(
            PresenceStatus.Online,
            snapshot.Status);
    }

    [Fact]
    public async Task LastConnectionDisconnect_SetsOffline()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var userId = Guid.NewGuid();

        registry.Connect("tab-1", userId);

        var exit = registry.Disconnect("tab-1");

        var snapshot = await registry.GetStatusAsync(
            userId);

        Assert.NotNull(exit);
        Assert.True(exit.IsFullyOffline);

        Assert.Equal(
            PresenceStatus.Offline,
            snapshot.Status);

        Assert.NotNull(snapshot.LastSeenAt);
    }

    [Fact]
    public async Task Playing_HasHigherPriorityThanLobby()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var userId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        registry.Connect("lobby", userId);
        registry.Connect("game", userId);

        registry.SetLocation(
            "lobby",
            PresenceStatus.InLobby);

        registry.SetLocation(
            "game",
            PresenceStatus.Playing,
            gameId);

        var snapshot = await registry.GetStatusAsync(
            userId);

        Assert.Equal(
            PresenceStatus.Playing,
            snapshot.Status);
    }

    [Fact]
    public void SpectatorCount_DeduplicatesSameUser()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var spectatorId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        registry.Connect("tab-a", spectatorId);
        registry.Connect("tab-b", spectatorId);

        registry.SetLocation(
            "tab-a",
            PresenceStatus.InRoom,
            gameId,
            isSpectator: true);

        registry.SetLocation(
            "tab-b",
            PresenceStatus.InRoom,
            gameId,
            isSpectator: true);

        Assert.Equal(
            1,
            registry.CountSpectators(gameId));
    }

    [Fact]
    public void ReconnectionFlag_IsConsumedOnce()
    {
        var registry = new ConnectionRegistry(
            TimeProvider.System);

        var userId = Guid.NewGuid();
        var gameId = Guid.NewGuid();

        registry.MarkGameDisconnected(
            userId,
            gameId);

        Assert.True(
            registry.ConsumeGameReconnection(
                userId,
                gameId));

        Assert.False(
            registry.ConsumeGameReconnection(
                userId,
                gameId));
    }
}