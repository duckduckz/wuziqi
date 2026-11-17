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
  waitFor,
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
import { ApiError } from '@/lib/api/apiError';
import { tokenStore } from '@/lib/auth/tokenStore';

import { useAuthStore } from '../store/authStore';

import { LoginForm } from './LoginForm';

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

/**
 * Render LoginForm with the dependencies
 * it normally receives from App.tsx.
 */
function renderLoginForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route
            path="/login"
            element={<LoginForm />}
          />

          <Route
            path="/lobby"
            element={<h1>Lobby Page</h1>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('LoginForm', () => {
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

  it('logs in and navigates to the lobby', async () => {
    const user = userEvent.setup();

    const loginRequest = vi
      .spyOn(authApi, 'login')
      .mockResolvedValue(session);

    renderLoginForm();

    await user.type(
      screen.getByRole('textbox', {
        name: 'Email or Username',
      }),
      'TestPlayer'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'password123'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Log In',
      })
    );

    await waitFor(() => {
      expect(loginRequest).toHaveBeenCalledWith({
        userNameOrEmail: 'TestPlayer',
        password: 'password123',
      });
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Lobby Page',
      })
    ).toBeInTheDocument();

    expect(
      useAuthStore.getState().status
    ).toBe('authenticated');

    expect(
      useAuthStore.getState().user?.userName
    ).toBe('TestPlayer');

    expect(
      tokenStore.getAccessToken()
    ).toBe('test-access-token');
  });

  it('does not submit empty credentials', async () => {
    const user = userEvent.setup();

    const loginRequest = vi
      .spyOn(authApi, 'login')
      .mockResolvedValue(session);

    renderLoginForm();

    await user.click(
      screen.getByRole('button', {
        name: 'Log In',
      })
    );

    expect(
      await screen.findByText(
        'Username or email is required.'
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText('Password is required.')
    ).toBeInTheDocument();

    expect(loginRequest).not.toHaveBeenCalled();
  });

  it('displays invalid credential errors', async () => {
    const user = userEvent.setup();

    vi.spyOn(authApi, 'login').mockRejectedValue(
      new ApiError({
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message:
          'Incorrect username, email, or password.',
      })
    );

    renderLoginForm();

    await user.type(
      screen.getByRole('textbox', {
        name: 'Email or Username',
      }),
      'WrongPlayer'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'wrongpassword'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Log In',
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Incorrect username, email, or password.'
    );

    expect(
      useAuthStore.getState().status
    ).toBe('anonymous');

    expect(
      tokenStore.getAccessToken()
    ).toBeNull();
  });
});
