import type { HubEventMap,HubEventName,HubName } from '@/types/realtime';
import { getHubConnection } from './connectionManager';

export const HUB_EVENTS = {
    user: [
        'PrivateMessageReceived',
        'NotificationReceived',
        'UnreadCountsChanged',
        'FriendRequestReceived',
        'FriendRequestAccepted',
        'FriendListUpdated',
        'GameInviteReceived',
        'GameInviteAccepted',
        'PresenceChanged',
    ],

    lobby: [
        'RoomCreated',
        'RoomUpdated',
        'RoomClosed',
        'PlayerJoined',
        'PlayerLeft',
        'GameStarted',
        'LobbyMessageReceived',
        'RoomMessageReceived',
    ],

    game: [
        'GameStarted',
        'MovePlaced',
        'TurnChanged',
        'GameEnded',
        'DrawOfferChanged',
        'GameMessageReceived',
        'PlayerDisconnected',
        'PlayerReconnected',
        'SpectatorJoined',
        'SpectatorLeft',
    ],

    presence: [],
} as const satisfies Record<HubName,readonly HubEventName[]>;

export function onHubEvent<K extends HubEventName>(
    hubName: HubName,
    eventName: K,
    handler: (payload: HubEventMap[K]) => void
): () => void {
    const connection = getHubConnection(hubName);
    const wrapped = (payload: HubEventMap[K]) => {
        handler(payload);
    };
    connection.on(eventName, wrapped);

    return () => {
        connection.off(eventName, wrapped);
    };
}
