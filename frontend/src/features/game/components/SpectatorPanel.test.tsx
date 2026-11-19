import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { MemoryRouter } from 'react-router';

import { SpectatorPanel } from './SpectatorPanel';

describe('SpectatorPanel', () => {
    it('shows a live spectator count', () => {
        render(
            <MemoryRouter>
                <SpectatorPanel
                    count={3}
                    isSpectator={false}
                    isLive
                    canWatchLive={false}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('3 spectators watching')
        ).toBeInTheDocument();
    });

    it('shows spectator mode and stop watching', () => {
        render(
            <MemoryRouter>
                <SpectatorPanel
                    count={1}
                    isSpectator
                    isLive
                    canWatchLive
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('Spectator Mode')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Stop Watching',
            })
        ).toHaveAttribute('href', '/lobby');
    });

    it('shows finished-game information', () => {
        render(
            <MemoryRouter>
                <SpectatorPanel
                    count={0}
                    isSpectator
                    isLive={false}
                    canWatchLive={false}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText(/this match has finished/i)
        ).toBeInTheDocument();
    });
});