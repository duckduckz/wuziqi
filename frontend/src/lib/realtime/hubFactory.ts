
import {
    HubConnectionBuilder,
    LogLevel,
    type HubConnection,
} from '@microsoft/signalr';

import { refreshSession } from '@/lib/api/httpClient';
import { toApiError } from '@/lib/api/apiError';
import { tokenStore } from '@/lib/auth/tokenStore';
import { notifySessionExpired } from '@/lib/auth/sessionEvents';
import type { HubName } from '@/types/realtime';

const HUB_PATHS: Record<HubName, string> = {
    user: '/hubs/user',
    lobby: '/hubs/lobby',
    game: '/hubs/game',
    presence: '/hubs/presence',
};


// Get a usable JWT.
export async function getRealtimeAccessToken():
    Promise<string> {
    const session = tokenStore.getSession();

    if (session) {
        const expiresAt = Date.parse(session.expiresAt);

        if (
            Number.isFinite(expiresAt) &&
            expiresAt > Date.now() + 60_000
        ) {
            return session.accessToken;
        }
    }

    try {
        const refreshed = await refreshSession();

        return refreshed.accessToken;
    } catch (error) {
        const apiError = toApiError(error);

        if (apiError.status === 401) {
            notifySessionExpired();
        }

        throw apiError;
    }
}


// Create one connection object for a backend hub.

export function createHubConnection(
    hubName: HubName
): HubConnection {
    const url = HUB_PATHS[hubName];

    return new HubConnectionBuilder()
        .withUrl(url, {
            accessTokenFactory: getRealtimeAccessToken,
            withCredentials: true,
        })
        .withAutomaticReconnect([
            0,
            2_000,
            10_000,
            30_000,
        ])
        .configureLogging(
            import.meta.env.DEV
                ? LogLevel.Warning
                : LogLevel.Error
        )
        .build();
}
