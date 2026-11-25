import { authApi } from '@/lib/api/authApi';
import { useAuthStore } from '../store/authStore';

let pendingGuestSession: Promise<void> | null = null;

export async function ensureGuestSession(): Promise<void> {
    const state = useAuthStore.getState();

    if (state.status === 'authenticated') {
        if (state.user) {
            return;
        }

        throw new Error('Invalid authentication session.');
    }

    if (state.status !== 'anonymous') {
        throw new Error(
            'Your session is not ready. Please refresh and try again.'
        );
    }

    if (!pendingGuestSession) {
        pendingGuestSession = authApi
            .createGuestSession()
            .then((session) => {
                useAuthStore
                    .getState()
                    .setAuthenticated(session);
            })
            .finally(() => {
                pendingGuestSession = null;
            });
    }

    await pendingGuestSession;
}
