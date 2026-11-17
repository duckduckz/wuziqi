import { beforeEach, describe, expect, it } from 'vitest';
import type { AuthResponse } from '@/types/api';
import { tokenStore } from './tokenStore';

const sampleSession: AuthResponse = {
    user: {
        id: '00000000-0000-0000-0000-000000000001',
        userName: 'TestPlayer',
        email: 'player@example.com',
        roles: ['Player'],
    },
    accessToken: 'example-access-token',
    expiresAt: '2026-12-01T12:00:00Z',
};

    describe('tokenStore', () => {
        beforeEach(() => {
            tokenStore.clearSession();
        });

        it('starts without an access token', () => {
            expect(tokenStore.getAccessToken()).toBeNull();
        });

        it('stores an authenticated session', () => {
            tokenStore.setSession(sampleSession);

            expect(tokenStore.getAccessToken()).toBe('example-access-token');

            expect(tokenStore.getSession()?.user.userName).toBe('TestPlayer');
        });

        it('clears the session', () => {
            tokenStore.setSession(sampleSession);
            tokenStore.clearSession();

            expect(tokenStore.getSession()).toBeNull();
            expect(tokenStore.getAccessToken()).toBeNull();
        });
});
