import type { QueryClient } from '@tanstack/react-query';
import type { FriendsPresenceSnapshot } from '@/types/realtime';
import { queryKeys } from '@/lib/api/queryKeys';
import { roomsApi } from '@/lib/api/roomsApi';
import { gamesApi } from '@/lib/api/gameApi';
import { connectPresenceHub, subscribeHubReconnected } from './connectionManager';

import {
    getLobbyTarget,
    getGameTarget,
    replayLobbySubscription,
    replayGameSubscription,
} from './subscriptions';

import { onHubEvent } from './hubEvents';

import type { GameDetails } from '@/types/api';

import { applyGameEnded, applyMovePlaced, applyTurnChanged } from './gameStateCache';

export function registerRealtimeSynchronization(queryClient: QueryClient): () => void {
    const cleanups: Array<() => void> = [];

    const invalidate = (queryKey: readonly unknown[]): void => {
        void queryClient.invalidateQueries({
            queryKey,
        });
    };

    // lobby and room events
    cleanups.push(
        onHubEvent('lobby', 'RoomCreated', () => {
            invalidate(queryKeys.rooms.all);
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'RoomUpdated', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'RoomClosed', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'PlayerJoined', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'PlayerLeft', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'GameStarted', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'LobbyMessageReceived', () => {
            invalidate(['messages', 'lobby']);
        })
    );

    cleanups.push(
        onHubEvent('lobby', 'RoomMessageReceived', (event) => {
            invalidate(['messages', 'room', event.roomId]);
        })
    );

    // game events
    cleanups.push(
        onHubEvent('game', 'GameStarted', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
            invalidate(queryKeys.rooms.detail(event.roomId));
        })
    );


    cleanups.push(
        onHubEvent('game', 'MovePlaced', (event) => {
            const key = queryKeys.games.detail(event.gameId);

            const current =
                queryClient.getQueryData<GameDetails>(key);

            const updated = applyMovePlaced(current, event);

            if (updated && updated !== current) {
                queryClient.setQueryData(key, updated);
            } else if (
                !current ||
                event.moveNumber > current.lastMoveNumber + 1
            ) {
                //  reload the complete authoritative state when missed
                invalidate(key);
            }
        })
    );

    cleanups.push(
        onHubEvent('game', 'TurnChanged', (event) => {
            const key = queryKeys.games.detail(event.gameId);

            const current =
                queryClient.getQueryData<GameDetails>(key);

            const updated = applyTurnChanged(current, event);

            if (updated && updated !== current) {
                queryClient.setQueryData(key, updated);
            } else if (!current) {
                invalidate(key);
            }
        })
    );




    cleanups.push(
        onHubEvent('game', 'GameEnded', (event) => {
            const key = queryKeys.games.detail(event.gameId);

            // preserve confirmed settlement and ELO values.
            queryClient.setQueryData(
                queryKeys.games.result(event.gameId),
                event
            );

            // update the game state immediately in every connected client.
            queryClient.setQueryData<GameDetails>(
                key,
                (current) => applyGameEnded(current, event)
            );

            invalidate(key);
            invalidate(queryKeys.games.moves(event.gameId));

            // refresh player ratings and leaderboard.
            invalidate(queryKeys.leaderboard.all);

            invalidate(
                queryKeys.players.profile(
                    event.blackPlayer.userId
                )
            );

            invalidate(
                queryKeys.players.profile(
                    event.whitePlayer.userId
                )
            );
        })
    );


    cleanups.push(
        onHubEvent('game', 'DrawOfferChanged', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    cleanups.push(
        onHubEvent('game', 'GameMessageReceived', (event) => {
            invalidate(['messages', 'game', event.gameId]);
        })
    );

    cleanups.push(
        onHubEvent('game', 'PlayerDisconnected', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    cleanups.push(
        onHubEvent('game', 'PlayerReconnected', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    cleanups.push(
        onHubEvent('game', 'SpectatorJoined', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    cleanups.push(
        onHubEvent('game', 'SpectatorLeft', (event) => {
            invalidate(queryKeys.games.detail(event.gameId));
        })
    );

    // user eventsu
    cleanups.push(
        onHubEvent('user', 'PrivateMessageReceived', (event) => {
            invalidate([
                'messages',
                'conversation',
                event.conversationId,
            ]);

            invalidate(['messages', 'conversations']);
            invalidate(queryKeys.messages.unreadCount);
        })
    );

    cleanups.push(
        onHubEvent('user', 'NotificationReceived', () => {
            invalidate(queryKeys.notifications.all);
        })
    );

    cleanups.push(
        onHubEvent('user', 'UnreadCountsChanged', (event) => {
            queryClient.setQueryData(
                queryKeys.messages.unreadCount,
                { unreadCount: event.messages }
            );

            queryClient.setQueryData(
                queryKeys.notifications.unreadCount,
                { unreadCount: event.notifications }
            );

            invalidate(queryKeys.social.receivedRequests);
        })
    );

    cleanups.push(
        onHubEvent('user', 'FriendRequestReceived', () => {
            invalidate(queryKeys.social.receivedRequests);
            invalidate(queryKeys.notifications.all);
        })
    );

    cleanups.push(
        onHubEvent('user', 'FriendRequestAccepted', () => {
            invalidate(queryKeys.social.friends);
            invalidate(queryKeys.social.sentRequests);
            invalidate(queryKeys.notifications.all);
        })
    );

    cleanups.push(
        onHubEvent('user', 'FriendListUpdated', () => {
            invalidate(queryKeys.social.friends);
            invalidate(queryKeys.social.friendsPresence);
        })
    );

    cleanups.push(
        onHubEvent('user', 'GameInviteReceived', () => {
            invalidate(queryKeys.notifications.all);
        })
    );

    cleanups.push(
        onHubEvent('user', 'GameInviteAccepted', (event) => {
            invalidate(queryKeys.rooms.all);
            invalidate(queryKeys.rooms.detail(event.roomId));
            invalidate(queryKeys.notifications.all);
        })
    );

    cleanups.push(
        onHubEvent('user', 'PresenceChanged', (event) => {
            queryClient.setQueryData<FriendsPresenceSnapshot>(
                queryKeys.social.friendsPresence,
                (previous) => {
                    if (!previous) {
                        return previous;
                    }

                    return {
                        ...previous,
                        [event.userId]: {
                            userId: event.userId,
                            status: event.status,
                            lastSeenAt: event.lastSeenAt,
                        },
                    };
                }
            );
        })
    );

    // automatic reconnect recovery

    cleanups.push(subscribeHubReconnected('user', async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: queryKeys.messages.unreadCount,
            }),

            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.all,
            }),

            queryClient.invalidateQueries({
                queryKey: queryKeys.social.friends,
            }),

            queryClient.invalidateQueries({
                queryKey: ['messages', 'conversations'],
            }),
        ]);
    }));

    cleanups.push(
        subscribeHubReconnected('lobby', async () => {
            try {
                await replayLobbySubscription();
            } finally {
                await queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.all,
                });

                const target = getLobbyTarget();

                if (target?.kind === 'room') {
                    await queryClient.fetchQuery({
                        queryKey: queryKeys.rooms.detail(
                            target.roomId
                        ),
                        queryFn: () =>
                            roomsApi.getRoom(target.roomId),
                        staleTime: 0,
                    });
                } else if (target?.kind === 'lobby') {
                    await queryClient.invalidateQueries({
                        queryKey: ['messages', 'lobby'],
                    });
                }
            }
        })
    );

    cleanups.push(
        subscribeHubReconnected('game', async () => {
            try {
                await replayGameSubscription();
            } finally {
                const target = getGameTarget();

                if (target) {
                    await Promise.all([
                        queryClient.fetchQuery({
                            queryKey: queryKeys.games.detail(
                                target.gameId
                            ),
                            queryFn: () =>
                                gamesApi.getGame(target.gameId),
                            staleTime: 0,
                        }),

                        queryClient.fetchQuery({
                            queryKey: queryKeys.games.moves(
                                target.gameId
                            ),
                            queryFn: () =>
                                gamesApi.getMoves(target.gameId),
                            staleTime: 0,
                        }),
                    ]);
                }
            }
        })
    );

    cleanups.push(
        subscribeHubReconnected('presence', async () => {
            const connection = await connectPresenceHub();
            const snapshot = await connection.invoke<FriendsPresenceSnapshot>('GetFriendsPresence');

            queryClient.setQueryData(
                queryKeys.social.friendsPresence,
                snapshot
            );
        })
    );

    return () => {
        for (const cleanup of cleanups) {
            cleanup();
        }
    };
}
