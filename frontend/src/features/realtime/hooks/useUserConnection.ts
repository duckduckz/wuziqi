import { useEffect, useState } from 'react';
import { connectUserHub } from '@/lib/realtime/connectionManager';
import { useConnectionStatus } from './useConnectionStatus';

export function useUserConnection(enabled: boolean) {
    const status = useConnectionStatus('user');

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        let active = true;

        void connectUserHub()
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
        };
    }, [enabled]);

    async function retry(): Promise<void> {
        try {
            await connectUserHub();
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
