import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { PlayShell } from './PlayShell';

describe('PlayShell', () => {
    it('renders the play title for solo mode', () => {
        render(
            <MemoryRouter initialEntries={['/play']}>
                <PlayShell mode="ai">
                    <div>Solo content</div>
                </PlayShell>
            </MemoryRouter>
        );

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Play',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Solo Play',
            })
        ).toHaveAttribute(
            'aria-current',
            'page'
        );

        expect(
            screen.getByText('Solo content')
        ).toBeInTheDocument();
    });

    it('renders the play title for online mode', () => {
        render(
            <MemoryRouter
                initialEntries={['/play/find-opponent']}
            >
                <PlayShell mode="online">
                    <div>Online content</div>
                </PlayShell>
            </MemoryRouter>
        );

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Play',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Find Opponent',
            })
        ).toHaveAttribute(
            'aria-current',
            'page'
        );

        expect(
            screen.getByText('Online content')
        ).toBeInTheDocument();
    });

    it('provides links to both play modes', () => {
        render(
            <MemoryRouter initialEntries={['/play']}>
                <PlayShell mode="ai">
                    <div>Play content</div>
                </PlayShell>
            </MemoryRouter>
        );

        expect(
            screen.getByRole('link', {
                name: 'Solo Play',
            })
        ).toHaveAttribute(
            'href',
            '/play'
        );

        expect(
            screen.getByRole('link', {
                name: 'Find Opponent',
            })
        ).toHaveAttribute(
            'href',
            '/play/find-opponent'
        );
    });
});