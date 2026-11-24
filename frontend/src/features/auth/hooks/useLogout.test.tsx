import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router';

import type { AuthResponse } from '@/types/api';

import { authApi } from '@/lib/api/authApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { tokenStore } from '@/lib/auth/tokenStore';

import { useAuthStore } from '../store/authStore';
import { useLogout } from './useLogout';

const session: AuthResponse = {
  user: {
    id: '00000000-0000-0000-0000-000000000001',
    userName: 'TestPlayer',
    email: 'player@example.com',
    roles: ['Player'],
  },
  accessToken: 'test-access-token',
  expiresAt: '2026-12-01T12:00:00Z',
};

function LogoutTestPage() {
  const logout = useLogout();

  return (
    <button
      type="button"
      onClick={() => logout.mutate()}
    >
      Log Out
    </button>
  );
}

describe('useLogout', () => {
  beforeEach(() => {
    tokenStore.clearSession();

    useAuthStore.setState({
      status: 'anonymous',
      user: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('clears private data after logout', async () => {
    const user = userEvent.setup();

    useAuthStore
      .getState()
      .setAuthenticated(session);

    const logoutRequest = vi
      .spyOn(authApi, 'logout')
      .mockResolvedValue(undefined);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    // Simulate cached private friends data.
    queryClient.setQueryData(
      queryKeys.social.friends,
      [{ userId: 'friend-1', username: 'Mochi' }]
    );

    expect(
      queryClient.getQueryData(
        queryKeys.social.friends
      )
    ).toBeDefined();

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/profile']}>
          <Routes>
            <Route
              path="/profile"
              element={<LogoutTestPage />}
            />

            <Route
              path="/lobby"
              element={<h1>Guest Lobby</h1>}
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Log Out',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Guest Lobby',
      })
    ).toBeInTheDocument();

    expect(logoutRequest).toHaveBeenCalledOnce();

    expect(
      tokenStore.getAccessToken()
    ).toBeNull();

    expect(
      useAuthStore.getState().status
    ).toBe('anonymous');

    expect(
      queryClient.getQueryData(
        queryKeys.social.friends
      )
    ).toBeUndefined();
  });
});