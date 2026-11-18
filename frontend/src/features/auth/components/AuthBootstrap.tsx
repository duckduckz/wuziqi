import { useEffect } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { subscribeSessionExpired } from '@/lib/auth/sessionEvents';

import { restoreAuthSession } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';

import { disconnectAll } from '@/lib/realtime/connectionManager';
import { resetSubscriptionIntents } from '@/lib/realtime/subscriptions';

export function AuthBootstrap() {
    const queryClient = useQueryClient();

    useEffect(() => {
        const unsubscribe = subscribeSessionExpired(
            () => {

                resetSubscriptionIntents();
                void disconnectAll();

                queryClient.clear();

                useAuthStore.getState().setAnonymous();
            }
        );

        void restoreAuthSession();

        return unsubscribe;
    }, [queryClient]);

    return null;
}
