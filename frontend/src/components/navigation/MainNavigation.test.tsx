import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MemoryRouter, Route, Routes } from 'react-router';
import { MainNavigation } from './MainNavigation';

describe('MainNavigation', () => {
    it('highlights the active route', () => {
        render(
            <MemoryRouter initialEntries={['/play']}>
                <MainNavigation />
            </MemoryRouter>
        );

        expect(screen.getByRole('link', {
                name: 'Play',
            })
        ).toHaveAttribute(
            'aria-current',
            'page'
            );

        expect(screen.getByRole('link', {
            name: 'Lobby',
        })).not.toHaveAttribute(
            'aria-current',
            'page'
        );
    });

    it('navigates between application pages', async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={['/play']}>
                <MainNavigation />
                    <Routes>
                        <Route path="/play" element={<p>Play page content</p>} />
                        <Route path="/lobby" element={<p>Lobby page content</p>} />
                    </Routes>
            </MemoryRouter>
        );

        await user.click(
            screen.getByRole('link', {
                name: 'Lobby',
            })
        );

        expect(screen.getByText('Lobby page content')).toBeInTheDocument();
    });
});
