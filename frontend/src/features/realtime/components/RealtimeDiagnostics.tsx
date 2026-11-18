import { useEffect, useState } from 'react';
import { HubConnectionState } from '@microsoft/signalr';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/queryKeys';

import { Panel, Button } from '@/components/ui';
import { RoomVisibility } from '@/types/api';
import { roomsApi } from '@/lib/api/roomsApi';
import { toApiError } from '@/lib/api/apiError';
import { onHubEvent } from '@/lib/realtime/hubEvents';
import { connectUserHub, connectPresenceHub } from '@/lib/realtime/connectionManager';
import { retryLobbySubscription, retryGameSubscription } from '@/lib/realtime/subscriptions';
import { useConnectionStatus } from '../hooks/useConnectionStatus';

export function RealtimeDiagnostics() {
    const queryClient = useQueryClient();
    const userStatus = useConnectionStatus('user');
    const lobbyStatus = useConnectionStatus('lobby');
    const gameStatus = useConnectionStatus('game');
    const presenceStatus = useConnectionStatus('presence');

    const [events, setEvents] = useState<string[]>([]);
    const [createdRoomId, setCreatedRoomId] = useState<string | null>(null);

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        function record(message: string): void {
            setEvents((previous) => [
                `${new Date().toLocaleTimeString()} - ${message}`,
                ...previous,
            ].slice(0, 20));
        }

        const cleanups = [
            onHubEvent('lobby', 'RoomCreated', (event) => {
                record(`RoomCreated: ${event.roomId}`);
            }),

            onHubEvent('lobby', 'RoomUpdated', (event) => {
                record(`RoomUpdated: ${event.roomId}`);
            }),

            onHubEvent('lobby', 'RoomClosed', (event) => {
                record(`RoomClosed: ${event.roomId}`);
            }),

            onHubEvent('game', 'MovePlaced', (event) => {
                record(
                    `MovePlaced: game ${event.gameId}, ` +
                    `move ${event.moveNumber}`
                );
            }),

            onHubEvent('user', 'UnreadCountsChanged', () => {
                record('UnreadCountsChanged');
            }),

            onHubEvent('user', 'NotificationReceived', () => {
                record('NotificationReceived');
            }),

            onHubEvent('user', 'PresenceChanged', () => {
                record('PresenceChanged');
            }),
        ];

        return () => {
            for (const cleanup of cleanups) {
                cleanup();
            }
        };
    }, []);

    const statuses = [
        { name: 'UserHub', status: userStatus },
        { name: 'LobbyHub', status: lobbyStatus },
        { name: 'GameHub', status: gameStatus },
        { name: 'PresenceHub', status: presenceStatus },
    ];

    async function retryConnections(): Promise<void> {
        setBusy(true);
        setError(null);

        try {
            const results = await Promise.allSettled([
                connectUserHub(),
                connectPresenceHub(),
                retryLobbySubscription(),
                retryGameSubscription(),
            ]);

            await queryClient.invalidateQueries({
                queryKey: queryKeys.social.friendsPresence,
            });

            const failed = results.filter(
                (result) => result.status === 'rejected'
            );

            if (failed.length > 0) {
                setError(
                    `${failed.length} connection or subscription ` +
                    'operation(s) failed. Check the browser console.'
                );
            }

        } finally {
            setBusy(false);
        }
    }

    async function createTestRoom(): Promise<void> {
        setBusy(true);
        setError(null);

        try {
            const room = await roomsApi.createRoom({
                name: `Realtime Test ${Date.now()}`,
                visibility: RoomVisibility.Public,
                allowSpectators: true,
            });

            setCreatedRoomId(room.id);
        } catch (reason) {
            setError(toApiError(reason).message);
        } finally {
            setBusy(false);
        }
    }

    async function closeTestRoom(): Promise<void> {
        if (!createdRoomId) {
            return;
        }

        setBusy(true);
        setError(null);

        try {
            await roomsApi.leaveRoom(createdRoomId);
            setCreatedRoomId(null);
        } catch (reason) {
            setError(toApiError(reason).message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white">
                    Realtime Diagnostics
                </h1>

                <p className="mt-2 text-sm text-slate-300">
                    Development-only SignalR connection and
                    event testing.
                </p>
            </div>

            <Panel tone="strong">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-white">
                        Connection Status
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {statuses.map((hub) => (
                            <div
                                key={hub.name}
                                className="
                                    flex items-center justify-between
                                    rounded-lg border border-white/10
                                    bg-slate-900/60 p-3
                                "
                            >
                                <span className="text-sm text-slate-200">
                                    {hub.name}
                                </span>

                                <span
                                    className={
                                        hub.status ===
                                        HubConnectionState.Connected
                                            ? 'text-emerald-300'
                                            : 'text-amber-300'
                                    }
                                >
                                    {hub.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    <Button
                        disabled={busy}
                        isLoading={busy}
                        onClick={() => {
                            void retryConnections();
                        }}
                    >
                        Retry Connections
                    </Button>

                    <p className="text-xs text-slate-400">
                        GameHub may remain disconnected until
                        you navigate to a game route.
                    </p>
                </div>
            </Panel>

            <Panel tone="strong">
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-white">
                        Test Lobby Events
                    </h2>

                    <p className="text-sm text-slate-300">
                        Creating a room uses the real backend
                        and broadcasts RoomCreated to lobby
                        subscribers.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <Button
                            disabled={busy || createdRoomId !== null}
                            onClick={() => {
                                void createTestRoom();
                            }}
                        >
                            Create Test Room
                        </Button>

                        <Button
                            variant="outline"
                            disabled={busy || createdRoomId === null}
                            onClick={() => {
                                void closeTestRoom();
                            }}
                        >
                            Close Test Room
                        </Button>
                    </div>

                    {createdRoomId && (
                        <p className="break-all text-xs text-slate-300">
                            Created room: {createdRoomId}
                        </p>
                    )}

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-300"
                        >
                            {error}
                        </p>
                    )}
                </div>
            </Panel>

            <Panel tone="strong">
                <div className="space-y-3">
                    <h2 className="text-xl font-semibold text-white">
                        Recent Events
                    </h2>

                    {events.length === 0 ? (
                        <p className="text-sm text-slate-400">
                            No tracked events received yet.
                        </p>
                    ) : (
                        <ul className="space-y-2">
                            {events.map((event, index) => (
                                <li
                                    key={`${event}-${index}`}
                                    className="
                                        rounded-lg bg-slate-900/60
                                        px-3 py-2 font-mono
                                        text-xs text-slate-300
                                    "
                                >
                                    {event}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Panel>
        </div>
    );
}
