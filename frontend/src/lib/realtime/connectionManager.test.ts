import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
    type Mock,
} from 'vitest';

import { HubConnectionState,type HubConnection } from '@microsoft/signalr';
import { createHubConnection } from './hubFactory';

import {
    connectUserHub,
    disconnectAll,
    getConnectionStatus,
    subscribeConnectionStatus,
} from './connectionManager';

vi.mock('./hubFactory', () => ({
    createHubConnection: vi.fn(),
}));

interface FakeConnection extends HubConnection {
    start: Mock<() => Promise<void>>;
    stop: Mock<() => Promise<void>>;
}

function makeFakeConnection(): FakeConnection {
    const connection = {
        state: HubConnectionState.Disconnected,

        onreconnecting: vi.fn(),
        onreconnected: vi.fn(),
        onclose: vi.fn(),

        on: vi.fn(),
        off: vi.fn(),
        invoke: vi.fn(),

        start: vi.fn(async () => {
            connection.state = HubConnectionState.Connected;
        }),

        stop: vi.fn(async () => {
            connection.state = HubConnectionState.Disconnected;
        }),
    };

    return connection as unknown as FakeConnection;
}

describe('connectionManager', () => {
    beforeEach(async () => {
        await disconnectAll();

        vi.clearAllMocks();

        vi.mocked(createHubConnection)
            .mockImplementation(() => makeFakeConnection());
    });

    afterEach(async () => {
        await disconnectAll();
    });

    it('shares one connection between concurrent callers', async () => {
        const [first, second] = await Promise.all([
            connectUserHub(),
            connectUserHub(),
        ]);

        expect(first).toBe(second);

        expect(createHubConnection)
            .toHaveBeenCalledTimes(1);

        expect(first.start)
            .toHaveBeenCalledTimes(1);
    });

    it('reports a connected status', async () => {
        await connectUserHub();

        expect(
            getConnectionStatus('user')
        ).toBe(HubConnectionState.Connected);
    });

    it('notifies status subscribers', async () => {
        const listener = vi.fn();

        const unsubscribe = subscribeConnectionStatus(
            'user',
            listener
        );

        await connectUserHub();

        expect(listener).toHaveBeenCalled();

        unsubscribe();
    });

    it('can retry after a failed initial start', async () => {
        const connection = makeFakeConnection();

        connection.start.mockRejectedValueOnce(
            new Error('Connection unavailable')
        );

        vi.mocked(createHubConnection)
            .mockReturnValue(connection);

        await expect(
            connectUserHub()
        ).rejects.toThrow('Connection unavailable');

        const connected = await connectUserHub();

        expect(connected).toBe(connection);

        expect(connection.start)
            .toHaveBeenCalledTimes(2);
    });

    it('stops and discards connections during logout', async () => {
        const connection = await connectUserHub();

        await disconnectAll();

        expect(connection.stop)
            .toHaveBeenCalledTimes(1);

        expect(
            getConnectionStatus('user')
        ).toBe(HubConnectionState.Disconnected);
    });
});
