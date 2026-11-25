import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { RoomStatus, RoomVisibility, type RoomDetails } from '@/types/api';
import { RoomHeader } from './RoomHeader';

const room: RoomDetails = {
    id: 'room-001',
    name: 'Ink Practice',
    hostUserId: 'host-001',

    visibility: RoomVisibility.Public,
    status: RoomStatus.Waiting,

    allowSpectators: true,
    hasPassword: false,

    playerCount: 1,
    maxPlayers: 2,
    players: [],

    gameId: null,

    createdAt: '2026-11-20T12:00:00Z',
    startedAt: null,
    finishedAt: null,
    closedAt: null,

    spectatorCount: 0,
    isQuickMatch: false,
};

function renderHeader(
    testRoom: RoomDetails,
    isHost = true,
    onOpenSettings = vi.fn(),
    onLeave = vi.fn()
) {
    render(
        <MemoryRouter>
            <div className="ink-ui ink-room">
                <RoomHeader
                    room={testRoom}
                    isHost={isHost}
                    onOpenSettings={
                        onOpenSettings
                    }
                    onLeave={onLeave}
                />
            </div>
        </MemoryRouter>
    );

    return {
        onOpenSettings,
        onLeave,
    };
}

describe('RoomHeader ink redesign', () => {
    it('shows room details and a lobby link', () => {
        renderHeader(room);

        expect(
            screen.getByRole('heading', {
                name: 'Ink Practice',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Back to Lobby',
            })
        ).toHaveAttribute(
            'href',
            '/lobby'
        );

        expect(
            screen.getByText('Waiting')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Standard (15×15)')
        ).toBeInTheDocument();
    });

    it('keeps the host settings callback', () => {
        const { onOpenSettings } =
            renderHeader(room);

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Settings',
            })
        );

        expect(
            onOpenSettings
        ).toHaveBeenCalledOnce();
    });

    it('keeps the leave callback', () => {
        const { onLeave } =
            renderHeader(room);

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Leave Room',
            })
        );

        expect(
            onLeave
        ).toHaveBeenCalledOnce();
    });

    it('hides settings from a guest', () => {
        renderHeader(
            room,
            false
        );

        expect(
            screen.queryByRole('button', {
                name: 'Settings',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Leave Room',
            })
        ).toBeInTheDocument();
    });

    it('keeps rematch room status', () => {
        renderHeader({
            ...room,
            status: RoomStatus.Finished,
            playerCount: 2,
        });

        expect(
            screen.getByText('Between Matches')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Settings',
            })
        ).toBeInTheDocument();
    });

    it('does not allow settings during a game', () => {
        renderHeader({
            ...room,
            status: RoomStatus.Playing,
            playerCount: 2,
            gameId: 'game-001',
        });

        expect(
            screen.queryByRole('button', {
                name: 'Settings',
            })
        ).not.toBeInTheDocument();
    });
});
