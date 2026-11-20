
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    render,
    screen,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { MemoryRouter } from 'react-router';

import { LobbyActions } from './LobbyActions';

describe('LobbyActions', () => {
    it('shows two banners when there is no current room', () => {
        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom={false}
                    onCreateRoom={vi.fn()}
                />
            </MemoryRouter>
        );

        const actions = screen.getByRole('region', {
            name: 'Lobby actions',
        });

        expect(actions).toHaveAttribute(
            'data-has-current-room',
            'false'
        );

        expect(
            screen.getByRole('button', {
                name: 'Create Room',
            })
        ).toBeEnabled();

        expect(
            screen.getByRole('link', {
                name: 'Play vs AI',
            })
        ).toHaveAttribute('href', '/play');

        expect(
            screen.queryByText('Current Room')
        ).not.toBeInTheDocument();
    });

    it('opens Create Room using the existing callback', async () => {
        const user = userEvent.setup();
        const onCreateRoom = vi.fn();

        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom={false}
                    onCreateRoom={onCreateRoom}
                />
            </MemoryRouter>
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Create Room',
            })
        );

        expect(onCreateRoom).toHaveBeenCalledOnce();
    });

    it('uses the three-banner layout when a current room exists', () => {
        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom
                    onCreateRoom={vi.fn()}
                    currentRoomCard={
                        <article
                            className="
                                ink-action-banner
                                ink-action-banner--current
                            "
                        >
                            Current Room
                        </article>
                    }
                />
            </MemoryRouter>
        );

        const actions = screen.getByRole('region', {
            name: 'Lobby actions',
        });

        expect(actions).toHaveAttribute(
            'data-has-current-room',
            'true'
        );

        expect(
            actions.querySelectorAll(
                ':scope > .ink-action-banner'
            )
        ).toHaveLength(3);

        expect(
            screen.getByText('Current Room')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Create Room',
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('link', {
                name: 'Play vs AI',
            })
        ).toBeInTheDocument();
    });

    it('does not show the old Browse Rooms action', () => {
        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom={false}
                    onCreateRoom={vi.fn()}
                />
            </MemoryRouter>
        );

        expect(
            screen.queryByRole('link', {
                name: /Browse Rooms/i,
            })
        ).not.toBeInTheDocument();
    });
});
