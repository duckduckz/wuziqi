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

import { DeleteAccountModal } from './DeleteAccountModal';

const mutate = vi.hoisted(() => vi.fn());

vi.mock('../hooks/useSettings', () => ({
    useDeleteAccount: () => ({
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

describe('DeleteAccountModal', () => {
    it('prevents deletion without confirmation', () => {
        render(
            <DeleteAccountModal
                onClose={vi.fn()}
            />
        );

        expect(
            screen.getByRole('button', {
                name: 'Permanently Delete Account',
            })
        ).toBeDisabled();
    });

    it('requires the exact confirmation text', async () => {
        const user = userEvent.setup();

        render(
            <DeleteAccountModal
                onClose={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText('Current password'),
            'Password123!'
        );

        await user.type(
            screen.getByLabelText('Type DELETE to confirm'),
            'delete'
        );

        expect(
            screen.getByRole('button', {
                name: 'Permanently Delete Account',
            })
        ).toBeDisabled();

        expect(mutate).not.toHaveBeenCalled();
    });

    it('requires the current password', async () => {
        const user = userEvent.setup();

        render(
            <DeleteAccountModal
                onClose={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText('Type DELETE to confirm'),
            'DELETE'
        );

        expect(
            screen.getByRole('button', {
                name: 'Permanently Delete Account',
            })
        ).toBeDisabled();
    });

    it('submits confirmed account deletion', async () => {
        const user = userEvent.setup();

        render(
            <DeleteAccountModal
                onClose={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText('Current password'),
            'Password123!'
        );

        await user.type(
            screen.getByLabelText('Type DELETE to confirm'),
            'DELETE'
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Permanently Delete Account',
            })
        );

        expect(mutate).toHaveBeenCalledWith({
            currentPassword: 'Password123!',
            confirmation: 'DELETE',
        });
    });

    it('does not delete the account when cancelled', async () => {
        const user = userEvent.setup();

        const onClose = vi.fn();

        render(
            <DeleteAccountModal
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