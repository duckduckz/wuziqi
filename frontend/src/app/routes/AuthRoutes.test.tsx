import { beforeEach, describe, expect, it} from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router';
import { render, screen } from '@testing-library/react';
import type { AuthResponse } from '@/types/api';
import { tokenStore } from '@/lib/auth/tokenStore';
import { useAuthStore } from '@/features/auth/store/authStore';
import { ProtectedRoute } from './ProtectedRoute';
import { GuestOnlyRoute } from './GuestOnlyRoute';

const session: AuthResponse = {
    user: {
        id: '00000000-0000-0000-0000-000000000001',
        userName: 'TestPlayer',
        email: 'player@example.com',
        roles: ['Player'],
    },
    accessToken: 'test-token',
    expiresAt: '2026-12-01T12:00:00Z',
};

describe('authentication route guards', () => {
    beforeEach(() => {
        tokenStore.clearSession();

        useAuthStore.setState({
            status: 'anonymous',
            user: null,
        });
    });

    it('redirects anonymous users away from protected pages', async () => {
        render(
            <MemoryRouter initialEntries={['/lobby']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/lobby" element={<p>Protected Lobby</p>} />
                    </Route>

                    <Route path="/login" element={<p>Login Screen</p>} />
                </Routes>
            </MemoryRouter>
        );

        expect(await screen.findByText('Login Screen')).toBeInTheDocument();
    });

    it('allows authenticated users into protected pages', async () => {
        useAuthStore
            .getState()
            .setAuthenticated(session);

        render(
            <MemoryRouter initialEntries={['/lobby']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route
                        path="/lobby"
                        element={<p>Protected Lobby</p>}
                        />
                    </Route>

                    <Route  path="/login" element={<p>Login Screen</p>} />
                </Routes>
            </MemoryRouter>
            );

            expect( await screen.findByText('Protected Lobby')).toBeInTheDocument();
    });

    it('redirects authenticated users away from login', async () => {
        useAuthStore
            .getState()
            .setAuthenticated(session);

        render(
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route element={<GuestOnlyRoute />}>
                        <Route
                        path="/login"
                        element={<p>Login Screen</p>}
                        />
                    </Route>

                    <Route
                        path="/lobby"
                        element={<p>Protected Lobby</p>}
                    />
                </Routes>
            </MemoryRouter>
        );

        expect(
            await screen.findByText('Protected Lobby')
        ).toBeInTheDocument();
    });


    it('allows a Guest to open the login page', () => {
        useAuthStore.getState().setAuthenticated({
            user: {
                id: '00000000-0000-0000-0000-000000000009',
                userName: 'Guest-test',
                email: 'guest-test@guest.invalid',
                roles: ['Guest'],
            },
            accessToken: 'guest-test-token',
            expiresAt: '2026-12-01T12:00:00Z',
        });

        render(
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route element={<GuestOnlyRoute />}>
                        <Route
                            path="/login"
                            element={<p>Login Screen</p>}
                        />
                    </Route>

                    <Route
                        path="/lobby"
                        element={<p>Lobby Screen</p>}
                    />
                </Routes>
            </MemoryRouter>
        );

        expect(
            screen.getByText('Login Screen')
        ).toBeInTheDocument();
    });


    it('blocks Guest access to protected Play pages', () => {
        useAuthStore.getState().setAuthenticated({
            user: {
                id: '00000000-0000-0000-0000-000000000009',
                userName: 'Guest-test',
                email: 'guest-test@guest.invalid',
                roles: ['Guest'],
            },
            accessToken: 'guest-test-token',
            expiresAt: '2026-12-01T12:00:00Z',
        });

        render(
            <MemoryRouter initialEntries={['/play']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/play"
                            element={<p>Protected Play</p>}
                        />
                    </Route>

                    <Route
                        path="/login"
                        element={<p>Login Screen</p>}
                    />
                </Routes>
            </MemoryRouter>
        );

        expect(
            screen.getByText('Login Screen')
        ).toBeInTheDocument();

        expect(
            screen.queryByText('Protected Play')
        ).not.toBeInTheDocument();
    });


});
