import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/authApi";
import { useAuthStore } from "../store/authStore";
import type { RegisterRequest } from '@/types/api';

export function useRegister() {
    const queryClient = useQueryClient();

    const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

    return useMutation({
        mutationFn: (request: RegisterRequest) =>
            authApi.register(request),
        onSuccess: (session) => {
            queryClient.clear();
            setAuthenticated(session);
        },
    });
}