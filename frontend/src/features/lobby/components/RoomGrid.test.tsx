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

import {
    RoomStatus,
    RoomVisibility,
    type RoomListItem,
} from '@/types/api';

import { RoomGrid } from './RoomGrid';

const waitingRoom: RoomListItem = {
    roomId: 'room-001',
    name: 'Ink Gomoku Room',

    hostUserId: 'host-001',
    hostUserName: 'host',
    hostDisplayName: 'Host Player',

    visibility: RoomVisibility.Public,
    status: RoomStatus.Waiting,

    allowSpectators: true,
    playerCount: 1,
    maxPlayers: 2,
    spectatorCount: 0,

    hasPassword: false,
    gameId: null,

    createdAt: '2026-11-20T12:00:00Z',
};

function renderGrid(
    rooms: RoomListItem[],
    onJoin = vi.fn()
) {
    render(
        <MemoryRouter>
            <div className="ink-ui ink-lobby">
                <RoomGrid
                    rooms={rooms}
                    currentRoomId={null}
                    hasActiveRoom={false}
                    searchText=""
                    onJoin={onJoin}
                />
            </div>
        </MemoryRouter>
    );

    return onJoin;
}

describe('RoomGrid ink table', () => {
    it('renders a semantic table', () => {
        renderGrid([waitingRoom]);

        expect(
            screen.getByRole('table')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('columnheader', {
                name: 'Room',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('columnheader', {
                name: 'Status',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText('Ink Gomoku Room')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Waiting')
        ).toBeInTheDocument();
    });

    it('keeps the Join callback', async () => {
        const user = userEvent.setup();
        const onJoin = renderGrid([waitingRoom]);

        await user.click(
            screen.getByRole('button', {
                name: 'Join',
            })
        );

        expect(onJoin).toHaveBeenCalledWith(
            waitingRoom
        );
    });

    it('keeps the spectator route', () => {
        renderGrid([waitingRoom]);

        expect(
            screen.getByRole('link', {
                name: 'Spectate',
            })
        ).toHaveAttribute(
            'href',
            `/rooms/${waitingRoom.roomId}/watch`
        );
    });

    it('renders an empty state without a table', () => {
        renderGrid([]);

        expect(
            screen.getByText('No matching rooms')
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('table')
        ).not.toBeInTheDocument();
    });

    it('does not allow Join when the user is in another room', () => {
        render(
            <MemoryRouter>
                <div className="ink-ui ink-lobby">
                    <RoomGrid
                        rooms={[waitingRoom]}
                        currentRoomId="another-room"
                        hasActiveRoom
                        searchText=""
                        onJoin={vi.fn()}
                    />
                </div>
            </MemoryRouter>
        );

        expect(
            screen.queryByRole('button', {
                name: 'Join',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Spectate',
            })
        ).toBeInTheDocument();
    });
});
