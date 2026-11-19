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
    it('shows two actions when no current room exists', () => {
        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom={false}
                    onCreateRoom={vi.fn()}
                />
            </MemoryRouter>
        );

        expect(
            screen.getByRole('button', {
                name: /Create Room/i,
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: /Play vs AI/i,
            })
        ).toHaveAttribute(
            'href',
            '/play'
        );

        expect(
            screen.queryByText('Current Room')
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText('Browse Rooms')
        ).not.toBeInTheDocument();
    });

    it('opens the create room dialog through callback', async () => {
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
                name: /Create Room/i,
            })
        );

        expect(onCreateRoom).toHaveBeenCalledOnce();
    });

    it('shows the current room as the third card', () => {
        render(
            <MemoryRouter>
                <LobbyActions
                    hasActiveRoom
                    onCreateRoom={vi.fn()}
                    currentRoomCard={
                        <div>Current Room: Test Room</div>
                    }
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('Current Room: Test Room')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: /Create Room/i,
            })
        ).toBeDisabled();

        expect(
            screen.getByRole('link', {
                name: /Play vs AI/i,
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