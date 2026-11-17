import {
    afterAll,
    afterEach,
    beforeAll,
    describe,
    expect,
    it,
} from 'vitest';

import { http, HttpResponse} from 'msw';
import { setupServer } from 'msw/node';
import { tokenStore } from '@/lib/auth/tokenStore';

import type {AuthResponse, PagedResult,RoomListItem} from '@/types/api';

import { authApi } from './authApi';
import { roomsApi } from './roomsApi';

const server = setupServer();

const emptyRooms: PagedResult<RoomListItem> = {
    items: [],
    page: 1,
    pageSize: 20,
    totalCount: 0,
    totalPages: 0,
};

const refreshedSession: AuthResponse = {
    user: {
        id: '00000000-0000-0000-0000-000000000001',
        userName: 'TestPlayer',
        email: 'player@example.com',
        roles: ['Player'],
    },
    accessToken: 'new-access-token',
    expiresAt: '2026-12-01T12:00:00Z',
};

beforeAll(() => {
    server.listen({
        onUnhandledFrame: 'error',
    });
});

afterEach(() => {
    server.resetHandlers();
    tokenStore.clearSession();
});

afterAll(() => {server.close()});

describe('HTTP client', () => {
    it('fetches a typed room list', async () => {
        server.use(
            http.get('*/api/rooms', () => {
                return HttpResponse.json(emptyRooms);
            })
        );

        const result = await roomsApi.getRooms();

        expect(result.items).toEqual([]);
        expect(result.totalCount).toBe(0);
    });

    it('refreshes an expired access token', async () => {
        let refreshCount = 0;

        tokenStore.setSession({
            ...refreshedSession,
            accessToken: 'expired-token',
        });

        server.use(
            http.get('*/api/rooms', ({ request }) => {
                const authorization = request.headers.get('authorization');

                if (
                    authorization === 'Bearer new-access-token'
                ) {
                    return HttpResponse.json(emptyRooms);
                }

                return HttpResponse.json({
                    status: 401,
                    code: 'UNAUTHORIZED',
                    detail: 'Invalid access token.',
                },
                { status: 401 }
                );
            }),

            http.post('*/api/auth/refresh', () => {
                refreshCount += 1;

                return HttpResponse.json(
                    refreshedSession
                );
            })
        );

        const [first, second] = await Promise.all([
            roomsApi.getRooms(),
            roomsApi.getRooms(),
        ]);

        expect(first.items).toEqual([]);
        expect(second.items).toEqual([]);

        expect(tokenStore.getAccessToken()).toBe('new-access-token');

        expect(refreshCount).toBe(1);
    });

    it('does not refresh after invalid login', async () => {
        let refreshCount = 0;

        server.use(
            http.post('*/api/auth/login', () => {
                return HttpResponse.json(
                    {
                        status: 401,
                        code: 'INVALID_CREDENTIALS',
                        detail: 'Invalid credentials.',
                    },
                    { status: 401 }
                );
            }),

            http.post('*/api/auth/refresh', () => {
                refreshCount += 1;

                return HttpResponse.json(
                    refreshedSession
                );
            })
        );

        await expect(
            authApi.login({
                userNameOrEmail: 'wrong',
                password: 'wrong',
            })
        ).rejects.toMatchObject({
            status: 401,
            code: 'INVALID_CREDENTIALS',
        });

        expect(refreshCount).toBe(0);
    });
});
