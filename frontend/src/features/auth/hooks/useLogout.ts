import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';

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

        onSuccess: () => {
            queryClient.clear();
            // clear zustand state and access token.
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
