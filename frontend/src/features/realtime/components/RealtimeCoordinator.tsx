import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router';

import { GameStatus } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';

import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';

import { registerRealtimeSynchronization } from '@/lib/realtime/reconnectSync';
import { useUserConnection } from '../hooks/useUserConnection';

import { useLobbyConnection, type LobbyMode } from '../hooks/useLobbyConnection';

import { useGameConnection, type GameMode } from '../hooks/useGameConnection';
import { usePresence } from '../hooks/usePresence';

export function RealtimeCoordinator() {
    const location = useLocation();
    const queryClient = useQueryClient();

    const {
        isAuthenticated,
        user,
    } = useAuth();

    // register global realtime handlers for the authenticated app.
    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        return registerRealtimeSynchronization(
            queryClient
        );
    }, [
        isAuthenticated,
        queryClient,
    ]);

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
                throw new Error('Game ID is required.');
            }

            return gamesApi.getGame(
                gameId,
                signal
            );
        },

        enabled:
            isAuthenticated &&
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

    if (isAuthenticated && isLobbyPage) {
        lobbyMode = 'lobby';
    }

    if (isAuthenticated && roomId) {
        lobbyMode = 'room';
    }

    let gameMode: GameMode = 'none';

    if (
        isAuthenticated &&
        gameId &&
        game?.status === GameStatus.Active
    ) {
        gameMode = isGamePlayer
            ? 'game'
            : 'spectator';
    }

    useUserConnection(isAuthenticated);

    useLobbyConnection(
        lobbyMode,
        roomId
    );

    useGameConnection(
        gameMode,
        gameId
    );

    usePresence(isAuthenticated);

    return null;
}
