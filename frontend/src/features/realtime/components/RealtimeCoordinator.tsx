import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { registerRealtimeSynchronization } from '@/lib/realtime/reconnectSync';
import { useUserConnection } from '../hooks/useUserConnection';
import { useLobbyConnection, type LobbyMode } from '../hooks/useLobbyConnection';
import { useGameConnection, type GameMode } from '../hooks/useGameConnection';
import { usePresence } from '../hooks/usePresence';


 //determines which hub groups need from current React Router location.
export function RealtimeCoordinator() {
    const location = useLocation();
    const queryClient = useQueryClient();

    const { isAuthenticated } = useAuth();

    // install the global event handlers once per authenticated application lifetime.
    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        return registerRealtimeSynchronization(
            queryClient
        );
    }, [isAuthenticated, queryClient]);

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

    let lobbyMode: LobbyMode = 'none';

    if (isAuthenticated && isLobbyPage) {
        lobbyMode = 'lobby';
    }

    if (isAuthenticated && roomId) {
        lobbyMode = 'room';
    }

    const searchParams = new URLSearchParams(location.search);

    const wantsSpectatorMode = searchParams.get('spectate') === '1';

    let gameMode: GameMode = 'none';

    if (isAuthenticated && gameId) {
        gameMode = wantsSpectatorMode
            ? 'spectator'
            : 'game';
    }

    useUserConnection(isAuthenticated);

    useLobbyConnection(lobbyMode,roomId);

    useGameConnection(gameMode,gameId);

    // connect PresenceHub and retrieve a friend snapshot.
    usePresence(isAuthenticated);

    return null;
}
