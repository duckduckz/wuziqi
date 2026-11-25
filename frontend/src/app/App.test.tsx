import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {render,screen} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import { tokenStore } from '@/lib/auth/tokenStore';
import { useAuthStore } from'@/features/auth/store/authStore';

import App from './App';


vi.mock(
    '@/features/auth/components/AuthBootstrap',
    () => ({
        AuthBootstrap: () => null,
    })
);

function renderAppAt(path: string) {
    window.history.replaceState({}, '', path);

    const queryClient = new QueryClient({
        defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    );
}

describe('App routing', () => {
    beforeEach(() => {
        tokenStore.clearSession();

        useAuthStore.setState({
            status: 'anonymous',
            user: null,
        });
    });

    afterEach(() => {window.history.replaceState({}, '', '/')});

    it('renders the design preview', () => {
        renderAppAt('/design-preview');

        expect(
            screen.getByRole('heading', {
                name: 'CloudBoard Arena',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('heading', {
                name: 'Visual Component Preview',
            })
        ).toBeInTheDocument();
    });

    it('preserves the backend connection button', () => {
        renderAppAt('/design-preview');
        expect(
            screen.getByRole('button', {
                name: 'Check Backend Connection',
            })
        ).toBeInTheDocument();
    });

    it('renders the login page for anonymous users', () => {
        renderAppAt('/login');

        expect(
            screen.getByRole('heading', {
                name: 'Welcome Back',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Log In',
            })
        ).toBeInTheDocument();
    });


    it('allows anonymous users to open the lobby', async () => {
        renderAppAt('/lobby');

        expect(
            await screen.findByRole('heading', {
                name: 'Lobby',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Open user menu',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText('Anonymous')
        ).toBeInTheDocument();
    });



    it('allows anonymous users to view the leaderboard route', () => {
        renderAppAt('/leaderboard');

        expect(
            screen.getByRole('heading', {
                name: 'Leaderboard',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('navigation', {
                name: 'Main navigation',
            })
        ).toBeInTheDocument();
        });

    it('redirects anonymous users away from the Play route', async () => {
        renderAppAt('/play');

        expect(
            await screen.findByRole('heading', {
                name: 'Welcome Back',
            })
    ).toBeInTheDocument();
    });

});
