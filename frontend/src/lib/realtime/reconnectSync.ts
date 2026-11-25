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

import type { GameDetails, RoomDetails } from '@/types/api';

import { applyGameEnded, applyMovePlaced, applyTurnChanged } from './gameStateCache';

export function registerRealtimeSynchronization(queryClient: QueryClient): () => void {
    const cleanups: Array<() => void> = [];

    const invalidate = (queryKey: readonly unknown[]): void => {
        void queryClient.invalidateQueries({
            queryKey,
        });
    };


    const updateSpectatorCount = (
        gameId: string,
        count: number
    ): void => {
        // The server sends the complete count.
        queryClient.setQueryData(
            queryKeys.games.spectatorCount(gameId),
            count
        );

        // Keep the currently loaded room snapshot consistent.
        const game = queryClient.getQueryData<GameDetails>(
            queryKeys.games.detail(gameId)
        );

        if (!game) {
            return;
        }

        queryClient.setQueryData<RoomDetails>(
            queryKeys.rooms.detail(game.roomId),
            (current) => {
                if (!current) {
                    return current;
                }

                return {
                    ...current,
                    spectatorCount: count,
                };
            }
        );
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
            const key =
                queryKeys.games.detail(event.gameId);

            // Preserve the confirmed game result
            // and optional rating changes.
            queryClient.setQueryData(
                queryKeys.games.result(event.gameId),
                event
            );

            // Update the game state immediately
            // for both ranked and casual matches.
            queryClient.setQueryData<GameDetails>(
                key,
                (current) =>
                    applyGameEnded(current, event)
            );

            // Synchronize the final game state.
            invalidate(key);

            invalidate(
                queryKeys.games.moves(event.gameId)
            );

            // Ranked matches contain rating changes.
            // Casual matches return null.
            const blackPlayer = event.blackPlayer;
            const whitePlayer = event.whitePlayer;

            if (blackPlayer) {
                invalidate(
                    queryKeys.players.profile(
                        blackPlayer.userId
                    )
                );
            }

            if (whitePlayer) {
                invalidate(
                    queryKeys.players.profile(
                        whitePlayer.userId
                    )
                );
            }

            // Only refresh rankings when the game
            // contains confirmed rating changes.
            if (blackPlayer || whitePlayer) {
                invalidate(
                    queryKeys.leaderboard.all
                );
            }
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
            updateSpectatorCount(
                event.gameId,
                event.spectatorCount
            );
        })
    );

    cleanups.push(
        onHubEvent('game', 'SpectatorLeft', (event) => {
            updateSpectatorCount(
                event.gameId,
                event.spectatorCount
            );
        })
    );


    // user eventsu

    cleanups.push(
        onHubEvent(
            'user',
            'PrivateMessageReceived',
            (event) => {
                invalidate([
                    'messages',
                    'conversation',
                    event.conversationId,
                ]);

                invalidate(
                    queryKeys.messages.conversationDetails(
                        event.conversationId
                    )
                );

                invalidate([
                    'messages',
                    'conversations',
                ]);

                invalidate(
                    queryKeys.messages.unreadCount
                );
            }
        )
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
            invalidate(queryKeys.notifications.unreadCount);
        })
    );

    cleanups.push(
        onHubEvent('user', 'FriendRequestAccepted', () => {
            invalidate(queryKeys.social.friends);
            invalidate(queryKeys.social.friendsPresence);
            invalidate(queryKeys.social.receivedRequests);
            invalidate(queryKeys.social.sentRequests);

            invalidate(queryKeys.notifications.all);
            invalidate(queryKeys.notifications.unreadCount);

            invalidate(['players', 'online']);
            invalidate(['messages', 'conversations']);
        })
    );

    cleanups.push(
        onHubEvent('user', 'FriendListUpdated', () => {
            invalidate(queryKeys.social.friends);
            invalidate(queryKeys.social.friendsPresence);
            invalidate(queryKeys.social.receivedRequests);
            invalidate(queryKeys.social.sentRequests);
            invalidate(queryKeys.social.blockedUsers);

            invalidate(['players', 'online']);
            invalidate(['messages', 'conversations']);
            invalidate(['messages', 'conversation-detail']);
        })
    );



    cleanups.push(
        onHubEvent('user', 'GameInviteReceived', () => {
            invalidate(
                queryKeys.notifications.all
            );

            invalidate(
                queryKeys.invites.received
            );
        })
    );



    cleanups.push(
        onHubEvent('user', 'GameInviteAccepted', (event) => {
            invalidate(
                queryKeys.rooms.all
            );

            invalidate(
                queryKeys.rooms.detail(
                    event.roomId
                )
            );

            invalidate(
                queryKeys.notifications.all
            );

            invalidate(
                queryKeys.invites.received
            );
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
    cleanups.push(
        subscribeHubReconnected('user', async () => {
            await Promise.all([
                // Recover private messaging state.
                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversations',
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversation',
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        'messages',
                        'conversation-detail',
                    ],
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.messages.unreadCount,
                }),

                // Recover notification state.
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.notifications.all,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.notifications.unreadCount,
                }),

                // Recover pending game invitations.
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.invites.received,
                }),

                // Recover social state.
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.friends,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.receivedRequests,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.sentRequests,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.blockedUsers,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.friendsPresence,
                }),
            ]);
        })
    );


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
                    await queryClient.query({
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
                    // Recover the latest game state.
                    const game = await queryClient.query({
                        queryKey: queryKeys.games.detail(
                            target.gameId
                        ),

                        queryFn: () =>
                            gamesApi.getGame(target.gameId),

                        staleTime: 0,
                    });

                    // Recover move history and spectator count.
                    const [, room] = await Promise.all([
                        queryClient.query({
                            queryKey: queryKeys.games.moves(
                                target.gameId
                            ),

                            queryFn: () =>
                                gamesApi.getMoves(target.gameId),

                            staleTime: 0,
                        }),

                        roomsApi.getRoom(game.roomId),
                    ]);

                    // Update the room snapshot.
                    queryClient.setQueryData(
                        queryKeys.rooms.detail(game.roomId),
                        room
                    );

                    // Update the confirmed spectator count.
                    queryClient.setQueryData(
                        queryKeys.games.spectatorCount(
                            target.gameId
                        ),
                        room.spectatorCount
                    );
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
