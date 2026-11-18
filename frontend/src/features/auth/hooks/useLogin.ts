import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';
import type { LoginRequest } from '@/types/api';
import { disconnectAll } from '@/lib/realtime/connectionManager';
import { resetSubscriptionIntents } from '@/lib/realtime/subscriptions';

export function useLogin() {
    const queryClient = useQueryClient();
    const setAuthenticated = useAuthStore(
        (state) => state.setAuthenticated
    );

    return useMutation({
        mutationFn: (request: LoginRequest) =>
            authApi.login(request),
        onSuccess: async (session) => {
            resetSubscriptionIntents();
            
            await disconnectAll();
            queryClient.clear();

            setAuthenticated(session);
        },
    });
}