import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { RankedLeaderboardPlayer } from '@/types/api';
import { LeaderboardTable } from './LeaderboardTable';

const player: RankedLeaderboardPlayer = {
    position: 27,
    userId: 'player-1',
    username: 'chromeplayer06',
    displayName: 'ChromePlayer06',
    avatarUrl: '',
    rating: 1233,
    gamesPlayed: 15,
    wins: 8,
    losses: 6,
    draws: 1,
    ratingChange: 33,
    winRatePercent: 53.3,
};

describe('LeaderboardTable', () => {
    it('displays player ranking information', () => {
        render(
            <MemoryRouter>
                <LeaderboardTable
                    players={[player]}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('ChromePlayer06')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('Rank 27')
        ).toBeInTheDocument();

        expect(
            screen.getByText('53.3%')
        ).toBeInTheDocument();

        expect(
            screen.getByText('+33')
        ).toBeInTheDocument();
    });

    it('links to the public player profile', () => {
        render(
            <MemoryRouter>
                <LeaderboardTable
                    players={[player]}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByRole('link', {
                name: /ChromePlayer06/i,
            })
        ).toHaveAttribute(
            'href',
            '/players/player-1'
        );
    });

    it('preserves the original global rank', () => {
        render(
            <MemoryRouter>
                <LeaderboardTable
                    players={[player]}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByLabelText('Rank 27')
        ).toBeInTheDocument();

        expect(
            screen.queryByLabelText('Rank 1')
        ).not.toBeInTheDocument();
    });

    it('hides trend for period rankings', () => {
        render(
            <MemoryRouter>
                <LeaderboardTable
                    players={[player]}
                    showTrend={false}
                />
            </MemoryRouter>
        );

        expect(
            screen.queryByRole(
                'columnheader',
                { name: 'Trend' }
            )
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText('+33')
        ).not.toBeInTheDocument();
    });

    it('displays an empty state', () => {
        render(
            <MemoryRouter>
                <LeaderboardTable
                    players={[]}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText(
                'No matching players found.'
            )
        ).toBeInTheDocument();
    });
});