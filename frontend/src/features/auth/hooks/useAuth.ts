import { authApi } from '@/lib/api/authApi';
import { toApiError } from '@/lib/api/apiError';

import { useAuthStore } from '../store/authStore';

export async function restoreAuthSession(): Promise<void> {
        const state = useAuthStore.getState();

        if (state.status === 'authenticated') {
            return;
        }

        state.setChecking();

        try {
            const session = await authApi.restoreSession();

            useAuthStore.getState().setAuthenticated(session);
        } catch (error) {
            const apiError = toApiError(error);

            if (apiError.status === 401) {
                useAuthStore.getState().setAnonymous();

                return;
            }

            useAuthStore.getState().setUnavailable();
  
        }
}


export function useAuth() {
    const status = useAuthStore((state) => state.status);

    const user = useAuthStore((state) => state.user);

    const hasSession = status === 'authenticated';

    const isGuest =
        hasSession &&
        user?.roles.includes('Guest') === true;

    const isRegistered =
        hasSession &&
        user?.roles.some(
            (role) =>
                role === 'Player' ||
                role === 'Admin'
        ) === true;

    return {
        status,
        user,
        isAuthenticated: hasSession,
        isRegistered,
        isGuest,
        isChecking: status === 'checking',
    };
}
