import { useCallback, useSyncExternalStore } from 'react';
import type { HubName } from '@/types/realtime';
import {
    getConnectionStatus,
    subscribeConnectionStatus,
} from '@/lib/realtime/connectionManager';

export function useConnectionStatus(name: HubName) {
    const subscribe = useCallback(
        (listener: () => void) =>
            subscribeConnectionStatus(name, listener),
        [name]
    );

    const getSnapshot = useCallback(
        () => getConnectionStatus(name),
        [name]
    );

    return useSyncExternalStore(
        subscribe,
        getSnapshot,
        getSnapshot
    );
}
