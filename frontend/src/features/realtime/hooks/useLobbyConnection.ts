import { useEffect, useState } from 'react';
import type { Guid } from '@/types/api';
import {
    setLobbyTarget,
    retryLobbySubscription,
    type LobbyTarget,
} from '@/lib/realtime/subscriptions';

import { useConnectionStatus } from './useConnectionStatus';

export type LobbyMode =
    | 'none'
    | 'lobby'
    | 'room';

export function useLobbyConnection(mode: LobbyMode,roomId?: Guid) {
    const status = useConnectionStatus('lobby');

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let target: LobbyTarget = null;

        if (mode === 'lobby') {
            target = { kind: 'lobby' };
        }

        if (mode === 'room' && roomId) {
            target = {
                kind: 'room',
                roomId,
            };
        }

        let active = true;

        void setLobbyTarget(target)
            .then(() => {
                if (active) {
                    setError(null);
                }
            })
            .catch((reason: unknown) => {
                if (active) {
                    setError(String(reason));
                }
            });

        return () => {
            active = false;

            void setLobbyTarget(null).catch(
                (reason: unknown) => {
                    console.warn(
                        'Could not leave lobby subscription.',
                        reason
                    );
                }
            );
        };
    }, [mode, roomId]);

    async function retry(): Promise<void> {
        try {
            await retryLobbySubscription();
            setError(null);
        } catch (reason) {
            setError(String(reason));
        }
    }

    return {
        status,
        error,
        retry,
    };
}
