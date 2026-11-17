import {create} from 'zustand';
import type { AuthResponse, AuthUser } from '@/types/api';
import { tokenStore } from '@/lib/auth/tokenStore';

export type AuthStatus = 
    | 'checking'
    | 'authenticated'
    | 'anonymous'
    | 'unavailable';

interface AuthState {
    status: AuthStatus;
    user: AuthUser | null;

    setChecking: () => void;
    setAuthenticated: (session: AuthResponse) => void;
    setAnonymous: () => void;
    setUnavailable: () => void;
}

export const useAuthStore = create<AuthState>(
    (set) => ({
        status: 'checking',
        user: null,

        setChecking: () => {
            set({status: 'checking'});
        },

        setAuthenticated: (session) => {
            tokenStore.setSession(session);

            set({
                status: 'authenticated',
                user: session.user,
            });
        },

        setAnonymous: () => {
            tokenStore.clearSession();

            set({
                status: 'anonymous',
                user: null,
            });
        },

        setUnavailable: () => {
            set({
                status: 'unavailable',
                user: null,
            });
        },
    })
);