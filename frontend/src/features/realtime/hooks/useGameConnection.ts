import { useEffect, useState } from 'react';
import type { Guid } from '@/types/api';
import {
    setGameTarget,
    retryGameSubscription,
    type GameTarget,
} from '@/lib/realtime/subscriptions';

import { useConnectionStatus } from './useConnectionStatus';

export type GameMode =
    | 'none'
    | 'game'
    | 'spectator';

export function useGameConnection(mode: GameMode,gameId?: Guid) {
    const status = useConnectionStatus('game');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let target: GameTarget = null;

        if (mode === 'game' && gameId) {
            target = {
                kind: 'game',
                gameId,
            };
        }

        if (mode === 'spectator' && gameId) {
            target = {
                kind: 'spectator',
                gameId,
            };
        }

        let active = true;

        void setGameTarget(target)
            .then(() => {
                if (active) {
                    setError(null);
                }
            })

            .catch((reason: unknown) => {
                if (!active) {
                    return;
                }

                console.error(
                    '[GameHub] Failed to join game subscription',
                    {
                        mode,
                        gameId,
                        reason,
                    }
                );

                setError(String(reason));
            });


        return () => {
            active = false;

            void setGameTarget(null).catch(
                (reason: unknown) => {
                    console.warn(
                        'Could not leave game subscription.',
                        reason
                    );
                }
            );
        };
    }, [mode, gameId]);

    async function retry(): Promise<void> {
        try {
            await retryGameSubscription();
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
