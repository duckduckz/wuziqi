import type { AuthResponse } from "@/types/api";

//access token keep in memory
let currentSession: AuthResponse | null = null;
export const tokenStore = {
    getSession(): AuthResponse | null {
        return currentSession;
    },

    getAccessToken(): string | null {
        return currentSession?.accessToken ?? null;
    },

    setSession(session: AuthResponse): void {
        currentSession = session;
    },

    clearSession(): void {
        currentSession = null;
    },    
};