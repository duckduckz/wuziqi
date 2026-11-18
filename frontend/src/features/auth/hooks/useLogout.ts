import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';
import { disconnectAll } from '@/lib/realtime/connectionManager';
import { resetSubscriptionIntents } from '@/lib/realtime/subscriptions';


function useSessionLogout(allSessions: boolean) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const setAnonymous = useAuthStore(
        (state) => state.setAnonymous
    );

    return useMutation({
        mutationFn: allSessions
            ? authApi.logoutAll
            : authApi.logout,

        onSuccess: async () => {
            resetSubscriptionIntents();

            await disconnectAll();

            queryClient.clear();
            setAnonymous();
            navigate('/login', {
                replace: true,
            });
        },
    });
}

export function useLogout() {
    return useSessionLogout(false);
}

export function useLogoutAll() {
    return useSessionLogout(true);
}
