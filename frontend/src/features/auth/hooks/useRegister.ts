import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/authApi";
import { useAuthStore } from "../store/authStore";
import type { RegisterRequest } from '@/types/api';
import { resetSubscriptionIntents } from "@/lib/realtime/subscriptions";
import { disconnectAll } from "@/lib/realtime/connectionManager";

export function useRegister() {
    const queryClient = useQueryClient();

    const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

    return useMutation({
        mutationFn: (request: RegisterRequest) =>
            authApi.register(request),
        onSuccess: async (session) => {
            resetSubscriptionIntents();

            await disconnectAll();
            
            queryClient.clear();
            setAuthenticated(session);
        },
    });
}