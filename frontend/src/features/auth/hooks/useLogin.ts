import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';

export function useLogin() {
    const queryClient = useQueryClient();
    const setAuthenticated = useAuthStore(
        (state) => state.setAuthenticated
    );

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: (session) => {
            // prevent data from previous account shows in the new account
            queryClient.clear();

            setAuthenticated(session);
        },
    });
}