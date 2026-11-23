import { describe, expect, it } from 'vitest';

import {
    render,
    screen,
    within,
} from '@testing-library/react';

import { AuthLayout } from './AuthLayout';
import { AuthCard } from './AuthCard';

describe('Ink authentication layout', () => {
    it('uses the waiting-room background', () => {
        const { container } = render(
            <AuthLayout>
                <AuthCard
                    title="Welcome Back"
                    subtitle="Ready for another match?"
                >
                    <p>Login form content</p>
                </AuthCard>
            </AuthLayout>
        );

        expect(
            container.querySelector('.ink-page--waiting')
        ).toBeInTheDocument();
    });

    it('shows the logo only on the left', () => {
        render(
            <AuthLayout>
                <AuthCard
                    title="Welcome Back"
                    subtitle="Ready for another match?"
                >
                    <p>Login form content</p>
                </AuthCard>
            </AuthLayout>
        );

        const card = screen.getByRole('region', {
            name: 'Welcome Back',
        });

        expect(
            screen.getAllByRole('img', {
                name: 'CloudBoard Arena',
            })
        ).toHaveLength(1);

        expect(
            within(card).queryByRole('img', {
                name: 'CloudBoard Arena',
            })
        ).not.toBeInTheDocument();

        expect(card).toHaveClass('ink-auth__card');
    });

    it('shows the correct registration heading', () => {
        render(
            <AuthLayout>
                <AuthCard
                    title="Create Your Account"
                    subtitle="Join CloudBoard Arena."
                >
                    <p>Registration form content</p>
                </AuthCard>
            </AuthLayout>
        );

        expect(
            screen.getByRole('heading', {
                name: 'Create Your Account',
            })
        ).toBeInTheDocument();
    });
});
