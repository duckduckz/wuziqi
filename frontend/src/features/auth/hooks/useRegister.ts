import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/authApi";
import { useAuthStore } from "../store/authStore";

export function useRegister() {
    const queryClient = useQueryClient();

    const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

    return useMutation({
        mutationFn: authApi.register,
        onSuccess: (session) => {
            queryClient.clear();
            setAuthenticated(session);
        },
    });
}