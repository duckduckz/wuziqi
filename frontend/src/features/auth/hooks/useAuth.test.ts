import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import type { AuthResponse } from '@/types/api';
import { ApiError } from '@/lib/api/apiError';
import { authApi } from '@/lib/api/authApi';
import { tokenStore } from '@/lib/auth/tokenStore';
import { restoreAuthSession } from './useAuth';
import { useAuthStore } from '../store/authStore';

const session: AuthResponse = {
    user: {
        id: '00000000-0000-0000-0000-000000000001',
        userName: 'TestPlayer',
        email: 'player@example.com',
        roles: ['Player'],
    },
    accessToken: 'sample-access-token',
    expiresAt: '2026-12-01T12:00:00Z',
};

describe('restoreAuthSession', () => {
    beforeEach(() => {
        tokenStore.clearSession();

        useAuthStore.setState({
            status: 'checking',
            user: null,
        });
    });

    afterEach(() => {vi.restoreAllMocks()});

    it('restores a valid session', async () => {
        vi.spyOn(authApi, 'restoreSession').mockResolvedValue(session);

        await restoreAuthSession();

        expect(useAuthStore.getState().status).toBe('authenticated');
        expect(useAuthStore.getState().user?.userName).toBe('TestPlayer');
        expect(tokenStore.getAccessToken()).toBe('sample-access-token');
    });

    it('becomes anonymous for an expired refresh token', async () => {
        vi.spyOn(authApi, 'restoreSession')
        .mockRejectedValue(
            new ApiError({
                status: 401,
                code: 'REFRESH_TOKEN_EXPIRED',
                message: 'Session expired.',
            })
        );

        await restoreAuthSession();

        expect(useAuthStore.getState().status).toBe('anonymous');
        expect(tokenStore.getAccessToken()).toBeNull();
    });

    it('preserves an unavailable state for network failures', async () => {
        vi.spyOn(authApi, 'restoreSession')
        .mockRejectedValue(
            new ApiError({
            status: null,
            code: 'NETWORK_ERROR',
            message: 'Server unavailable.',
            })
        );

        await restoreAuthSession();

        expect(useAuthStore.getState().status).toBe('unavailable');
    });
});