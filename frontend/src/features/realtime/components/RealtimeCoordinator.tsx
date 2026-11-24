import { useEffect } from 'react';

import {
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { useLocation } from 'react-router';

import { GameStatus } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';

import { registerRealtimeSynchronization } from '@/lib/realtime/reconnectSync';

import { useUserConnection } from '../hooks/useUserConnection';

import {
    useLobbyConnection,
    type LobbyMode,
} from '../hooks/useLobbyConnection';

import {
    useGameConnection,
    type GameMode,
} from '../hooks/useGameConnection';

import { usePresence } from '../hooks/usePresence';

export function RealtimeCoordinator() {
    const location = useLocation();
    const queryClient = useQueryClient();

    const {
        isRegistered,
        isGuest,
        user,
    } = useAuth();

    const canParticipate =
        isRegistered || isGuest;

    useEffect(() => {
        if (!canParticipate) {
            return;
        }

        return registerRealtimeSynchronization(
            queryClient
        );
    }, [canParticipate, queryClient]);

    const roomMatch = location.pathname.match(
        /^\/rooms\/([^/]+)$/
    );

    const gameMatch = location.pathname.match(
        /^\/games\/([^/]+)$/
    );

    const roomId = roomMatch?.[1];
    const gameId = gameMatch?.[1];

    const isLobbyPage =
        location.pathname === '/lobby' ||
        location.pathname === '/dev/realtime';

    const gameQuery = useQuery({
        queryKey: queryKeys.games.detail(
            gameId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!gameId) {
                throw new Error(
                    'Game ID is required.'
                );
            }

            return gamesApi.getGame(
                gameId,
                signal
            );
        },

        enabled:
            canParticipate &&
            Boolean(gameId),

        staleTime: 2_000,
        retry: 1,
    });

    const game = gameQuery.data;

    const isGamePlayer = Boolean(
        game &&
        user &&
        (
            game.blackPlayerId === user.id ||
            game.whitePlayerId === user.id
        )
    );

    let lobbyMode: LobbyMode = 'none';

    if (canParticipate && isLobbyPage) {
        lobbyMode = 'lobby';
    }

    if (canParticipate && roomId) {
        lobbyMode = 'room';
    }

    let gameMode: GameMode = 'none';

    if (
        canParticipate &&
        gameId &&
        game?.status === GameStatus.Active
    ) {
        gameMode = isGamePlayer
            ? 'game'
            : 'spectator';
    }

    // UserHub and friend PresenceHub remain
    // restricted to registered players.
    useUserConnection(isRegistered);

    // Guests also need room and game updates.
    useLobbyConnection(
        lobbyMode,
        roomId
    );

    useGameConnection(
        gameMode,
        gameId
    );

    usePresence(isRegistered);

    return null;
}
