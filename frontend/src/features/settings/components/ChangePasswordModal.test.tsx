import type { ReactNode } from 'react';

import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { render, screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { ChangePasswordModal } from './ChangePasswordModal';

const mutate = vi.hoisted(() => vi.fn());

vi.mock('../hooks/useSettings', () => ({
    useChangePassword: () => ({
        mutate,
        isPending: false,
        isError: false,
        error: null,
    }),
}));

vi.mock('@/components/ui', async (importOriginal) => {
    const actual =
        await importOriginal<
            typeof import('@/components/ui')
        >();

    return {
        ...actual,

        Modal: ({
            title,
            children,
        }: {
            title: string;
            children: ReactNode;
        }) => (
            <div role="dialog" aria-label={title}>
                {children}
            </div>
        ),
    };
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe('ChangePasswordModal', () => {
    it('disables submission when fields are empty', () => {
        render(
            <ChangePasswordModal
                onClose={vi.fn()}
            />
        );

        expect(
            screen.getByRole('button', {
                name: 'Change Password',
            })
        ).toBeDisabled();
    });

    it('rejects mismatched passwords', async () => {
        const user = userEvent.setup();

        render(
            <ChangePasswordModal
                onClose={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText('Current password'),
            'OldPassword123!'
        );

        await user.type(
            screen.getByLabelText(/^New password/i),
            'NewPassword123!'
        );

        await user.type(
            screen.getByLabelText('Confirm new password'),
            'DifferentPassword123!'
        );

        expect(
            screen.getByText('Passwords do not match.')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Change Password',
            })
        ).toBeDisabled();

        expect(mutate).not.toHaveBeenCalled();
    });

    it('submits the current and new passwords', async () => {
        const user = userEvent.setup();

        render(
            <ChangePasswordModal
                onClose={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText('Current password'),
            'OldPassword123!'
        );

        await user.type(
            screen.getByLabelText(/^New password/i),
            'NewPassword123!'
        );

        await user.type(
            screen.getByLabelText('Confirm new password'),
            'NewPassword123!'
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Change Password',
            })
        );

        expect(mutate).toHaveBeenCalledWith({
            currentPassword: 'OldPassword123!',
            newPassword: 'NewPassword123!',
        });
    });

    it('closes the dialog when cancelled', async () => {
        const user = userEvent.setup();

        const onClose = vi.fn();

        render(
            <ChangePasswordModal
                onClose={onClose}
            />
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Cancel',
            })
        );

        expect(onClose).toHaveBeenCalledOnce();

        expect(mutate).not.toHaveBeenCalled();
    });
});