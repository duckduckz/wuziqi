import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';
import type { LoginRequest } from '@/types/api';

export function useLogin() {
    const queryClient = useQueryClient();
    const setAuthenticated = useAuthStore(
        (state) => state.setAuthenticated
    );

    return useMutation({
        mutationFn: (request: LoginRequest) =>
            authApi.login(request),
        onSuccess: (session) => {
            queryClient.clear();

            setAuthenticated(session);
        },
    });
}