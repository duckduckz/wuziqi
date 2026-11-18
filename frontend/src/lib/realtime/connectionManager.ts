
import { HubConnectionState, type HubConnection } from '@microsoft/signalr';
import type { HubName } from '@/types/realtime';
import { createHubConnection } from './hubFactory';

interface ConnectionSlot {
    connection: HubConnection;
    starting: Promise<HubConnection> | null;
    everConnected: boolean;
}

type StatusListener = () => void;
type ReconnectListener = () => void | Promise<void>;

export const HUB_NAMES: HubName[] = [
    'user',
    'lobby',
    'game',
    'presence',
];

const slots = new Map<HubName, ConnectionSlot>();

const statusListeners = new Map<
    HubName,
    Set<StatusListener>
>();

const reconnectListeners = new Map<
    HubName,
    Set<ReconnectListener>
>();

let shutdownPromise: Promise<void> | null = null;

function emitStatus(name: HubName): void {
    for (const listener of statusListeners.get(name) ?? []) {
        listener();
    }
}

function emitReconnected(name: HubName): void {
    const listeners = [
        ...(reconnectListeners.get(name) ?? []),
    ];

    for (const listener of listeners) {
        void Promise.resolve()
            .then(() => listener())
            .catch((error: unknown) => {
                console.error(
                    `Realtime recovery failed for ${name}.`,
                    error
                );
            });
    }
}


// create exactly one connection object for a given hub.

function getSlot(name: HubName): ConnectionSlot {
    const existing = slots.get(name);

    if (existing) {
        return existing;
    }

    const connection = createHubConnection(name);

    const slot: ConnectionSlot = {
        connection,
        starting: null,
        everConnected: false,
    };

    connection.onreconnecting(() => {emitStatus(name)});

    connection.onreconnected(() => {
        if (slot.everConnected) {
            emitReconnected(name);
        }

        emitStatus(name);
    });

    connection.onclose(() => {emitStatus(name)});

    slots.set(name, slot);

    return slot;
}


export function getHubConnection(name: HubName): HubConnection {
    return getSlot(name).connection;
}


export function getConnectionStatus(name: HubName): HubConnectionState {
    return (
        slots.get(name)?.connection.state ??
        HubConnectionState.Disconnected
    );
}

export function subscribeConnectionStatus(name: HubName,listener: StatusListener): () => void {
    let listeners = statusListeners.get(name);

    if (!listeners) {
        listeners = new Set();
        statusListeners.set(name, listeners);
    }

    listeners.add(listener);

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            statusListeners.delete(name);
        }
    };
}


// register a callback for a successful automatic reconnection.
export function subscribeHubReconnected(name: HubName, listener: ReconnectListener): () => void {
    let listeners = reconnectListeners.get(name);

    if (!listeners) {
        listeners = new Set();
        reconnectListeners.set(name, listeners);
    }

    listeners.add(listener);

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            reconnectListeners.delete(name);
        }
    };
}


export async function connectHub(name: HubName): Promise<HubConnection> {
    if (shutdownPromise) {
        throw new Error(
            'Realtime connections are shutting down.'
        );
    }

    const slot = getSlot(name);
    const state = slot.connection.state;

    if (state === HubConnectionState.Connected) {
        return slot.connection;
    }

    if (slot.starting) {
        return slot.starting;
    }

    if (state !== HubConnectionState.Disconnected) {
        throw new Error(
            `Cannot start ${name} while its state is ${state}.`
        );
    }

    const starting = slot.connection
        .start()
        .then(() => {
            slot.everConnected = true;

            emitStatus(name);

            return slot.connection;
        })
        .catch((error: unknown) => {
            emitStatus(name);
            throw error;
        })
        .finally(() => {
            slot.starting = null;
        });

    slot.starting = starting;

    emitStatus(name);

    return starting;
}

export function connectUserHub(): Promise<HubConnection> {return connectHub('user')}
export function connectLobbyHub(): Promise<HubConnection> {return connectHub('lobby')}
export function connectGameHub(): Promise<HubConnection> {return connectHub('game')}
export function connectPresenceHub(): Promise<HubConnection> {return connectHub('presence')}

export function disconnectAll(): Promise<void> {
    if (shutdownPromise) {
        return shutdownPromise;
    }

    const currentSlots = [...slots.values()];

    slots.clear();

    shutdownPromise = Promise.allSettled(
        currentSlots.map(async (slot) => {
            if (slot.starting) {
                try {
                    await slot.starting;
                } catch {
                    // failed start does not prevent cleanup.
                }
            }

            await slot.connection.stop();
        })
    )
        .then(() => {
            for (const name of HUB_NAMES) {
                emitStatus(name);
            }
        })
        .finally(() => {
            shutdownPromise = null;
        });

    return shutdownPromise;
}
