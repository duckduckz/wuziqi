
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
import { tokenStore } from '@/lib/auth/tokenStore';

import { useAuthStore } from '../store/authStore';

import { RegisterForm } from './RegisterForm';

const session: AuthResponse = {
  user: {
    id: '00000000-0000-0000-0000-000000000001',
    userName: 'NewPlayer',
    email: 'newplayer@example.com',
    roles: ['Player'],
  },
  accessToken: 'registration-access-token',
  expiresAt: '2026-12-01T12:00:00Z',
};

function renderRegisterForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route
            path="/register"
            element={<RegisterForm />}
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

describe('RegisterForm', () => {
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

  it('registers and navigates to the lobby', async () => {
    const user = userEvent.setup();

    const registerRequest = vi
      .spyOn(authApi, 'register')
      .mockResolvedValue(session);

    renderRegisterForm();

    await user.type(
      screen.getByLabelText('Username'),
      'NewPlayer'
    );

    await user.type(
      screen.getByLabelText('Email Address'),
      'newplayer@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', {
        exact: true,
      }),
      'password123'
    );

    await user.type(
      screen.getByLabelText('Confirm Password'),
      'password123'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Create Account',
      })
    );

    await waitFor(() => {
      expect(registerRequest).toHaveBeenCalledWith({
        userName: 'NewPlayer',
        email: 'newplayer@example.com',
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
      tokenStore.getAccessToken()
    ).toBe('registration-access-token');
  });

  it('rejects mismatched passwords', async () => {
    const user = userEvent.setup();

    const registerRequest = vi
      .spyOn(authApi, 'register')
      .mockResolvedValue(session);

    renderRegisterForm();

    await user.type(
      screen.getByLabelText('Username'),
      'NewPlayer'
    );

    await user.type(
      screen.getByLabelText('Email Address'),
      'newplayer@example.com'
    );

    await user.type(
      screen.getByLabelText('Password', {
        exact: true,
      }),
      'password123'
    );

    await user.type(
      screen.getByLabelText('Confirm Password'),
      'different123'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Create Account',
      })
    );

    expect(
      await screen.findByText(
        'Passwords do not match.'
      )
    ).toBeInTheDocument();

    expect(registerRequest).not.toHaveBeenCalled();
  });
});
