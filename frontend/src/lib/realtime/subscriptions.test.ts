import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

const mocks = vi.hoisted(() => ({
    lobbyInvoke: vi.fn(async () => undefined),
    gameInvoke: vi.fn(async () => undefined),
}));

vi.mock('./connectionManager', () => ({
    getConnectionStatus: vi.fn(() => 'Connected'),

    getHubConnection: vi.fn((name: string) => {
        return {
            invoke:
                name === 'lobby'
                    ? mocks.lobbyInvoke
                    : mocks.gameInvoke,
        };
    }),

    connectLobbyHub: vi.fn(async () => ({
        invoke: mocks.lobbyInvoke,
    })),

    connectGameHub: vi.fn(async () => ({
        invoke: mocks.gameInvoke,
    })),
}));

import {
    setLobbyTarget,
    setGameTarget,
    replayLobbySubscription,
    resetSubscriptionIntents,
    replayGameSubscription,
} from './subscriptions';

describe('realtime subscriptions', () => {
    beforeEach(() => {
        resetSubscriptionIntents();

        mocks.lobbyInvoke.mockClear();
        mocks.gameInvoke.mockClear();
    });

    afterEach(async () => {
        await setLobbyTarget(null);
        await setGameTarget(null);

        resetSubscriptionIntents();
    });

    it('joins the lobby', async () => {
        await setLobbyTarget({
            kind: 'lobby',
        });

        expect(mocks.lobbyInvoke)
            .toHaveBeenCalledWith('JoinLobby');
    });

    it('leaves the lobby before joining a room', async () => {
        const roomId = 'room-a';

        await setLobbyTarget({
            kind: 'lobby',
        });

        await setLobbyTarget({
            kind: 'room',
            roomId,
        });

        expect(mocks.lobbyInvoke.mock.calls).toEqual([
            ['JoinLobby'],
            ['LeaveLobby'],
            ['JoinRoom', roomId],
        ]);
    });

    it('leaves the old room before joining a new one', async () => {
        await setLobbyTarget({
            kind: 'room',
            roomId: 'room-a',
        });

        await setLobbyTarget({
            kind: 'room',
            roomId: 'room-b',
        });

        expect(mocks.lobbyInvoke.mock.calls).toEqual([
            ['JoinRoom', 'room-a'],
            ['LeaveRoom', 'room-a'],
            ['JoinRoom', 'room-b'],
        ]);
    });

    it('rejoins the desired lobby after reconnect', async () => {
        await setLobbyTarget({
            kind: 'lobby',
        });

        await replayLobbySubscription();

        expect(mocks.lobbyInvoke.mock.calls).toEqual([
            ['JoinLobby'],
            ['JoinLobby'],
        ]);
    });

    it('uses spectator methods for spectator games', async () => {
        await setGameTarget({
            kind: 'spectator',
            gameId: 'game-a',
        });

        await setGameTarget(null);

        expect(mocks.gameInvoke.mock.calls).toEqual([
            ['JoinAsSpectator', 'game-a'],
            ['LeaveSpectator', 'game-a'],
        ]);
    });


    it('leaves spectator mode before joining another game', async () => {
        await setGameTarget({
            kind: 'spectator',
            gameId: 'game-a',
        });

        await setGameTarget({
            kind: 'game',
            gameId: 'game-b',
        });

        expect(mocks.gameInvoke.mock.calls).toEqual([
            ['JoinAsSpectator', 'game-a'],
            ['LeaveSpectator', 'game-a'],
            ['JoinGame', 'game-b'],
        ]);
    });


    it('rejoins spectator mode after reconnect recovery', async () => {
        await setGameTarget({
            kind: 'spectator',
            gameId: 'game-a',
        });

        await replayGameSubscription();

        expect(mocks.gameInvoke.mock.calls).toEqual([
            ['JoinAsSpectator', 'game-a'],
            ['JoinAsSpectator', 'game-a'],
        ]);
    });


});
