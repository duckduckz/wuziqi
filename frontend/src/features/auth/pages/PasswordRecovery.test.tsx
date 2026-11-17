import {
  afterEach,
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

import { MemoryRouter } from 'react-router';

import { authApi } from '@/lib/api/authApi';

import { ForgotPasswordPage } from './ForgotPasswordPage';
import { ResetPasswordPage } from './ResetPasswordPage';

describe('Password recovery', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('submits a password reset request', async () => {
    const user = userEvent.setup();

    const forgotPassword = vi
      .spyOn(authApi, 'forgotPassword')
      .mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText('Email Address'),
      'player@example.com'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Send Reset Link',
      })
    );

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith({
        email: 'player@example.com',
      });
    });

    expect(
      await screen.findByText(
        /if this email is registered/i
      )
    ).toBeInTheDocument();
  });

  it('submits a valid new password with the token', async () => {
    const user = userEvent.setup();

    const resetPassword = vi
      .spyOn(authApi, 'resetPassword')
      .mockResolvedValue(undefined);

    render(
      <MemoryRouter
        initialEntries={[
          '/reset-password?email=player%40example.com&token=test-token',
        ]}
      >
        <ResetPasswordPage />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText('New Password'),
      'newpassword123'
    );

    await user.type(
      screen.getByLabelText('Confirm New Password'),
      'newpassword123'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Reset Password',
      })
    );

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith({
        email: 'player@example.com',
        token: 'test-token',
        newPassword: 'newpassword123',
      });
    });

    expect(
      await screen.findByText(
        /password has been reset successfully/i
      )
    ).toBeInTheDocument();
  });

  it('rejects a reset link without token parameters', () => {
    render(
      <MemoryRouter
        initialEntries={['/reset-password']}
      >
        <ResetPasswordPage />
      </MemoryRouter>
    );

    expect(
      screen.getByText(
        /reset link is incomplete or invalid/i
      )
    ).toBeInTheDocument();
  });
});