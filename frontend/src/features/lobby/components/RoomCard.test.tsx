import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { RoomListItem } from '@/types/api';
import { RoomStatus, RoomVisibility } from '@/types/api';
import { RoomCard } from './RoomCard';

const testRoom: RoomListItem = {
    roomId: 'a341d720-cfa1-4cc0-901e-336abe62fa22',
    name: 'Test Gomoku Room',
    hostUserId: 'af3642a0-facf-4191-9ca9-0731b98dce33',
    hostUserName: 'TestHost',
    hostDisplayName: 'Test Host',
    visibility: RoomVisibility.Public,
    status: RoomStatus.Waiting,
    allowSpectators: true,
    playerCount: 1,
    maxPlayers: 2,
    spectatorCount: 0,
    hasPassword: false,
    gameId: null,
    createdAt: '2026-11-18T12:00:00Z',
};

function renderRoomCard(
    room: RoomListItem,
    onJoin = vi.fn(),
    currentRoomId: string | null = null,
    hasActiveRoom = false
) {
    render(
        <MemoryRouter>
            <table>
                <tbody>
                    <RoomCard
                        room={room}
                        currentRoomId={currentRoomId}
                        hasActiveRoom={hasActiveRoom}
                        isJoining={false}
                        onJoin={onJoin}
                    />
                </tbody>
            </table>
        </MemoryRouter>
    );

    return onJoin;
}

describe('RoomCard', () => {
    it('shows a Join button for a waiting room', async () => {
        const user = userEvent.setup();

        const onJoin = renderRoomCard(testRoom);

        await user.click(
            screen.getByRole('button', {
                name: 'Join',
            })
        );

        expect(onJoin).toHaveBeenCalledWith(testRoom);
    });

    it('shows Return for the current room', () => {
        renderRoomCard(
            testRoom,
            vi.fn(),
            testRoom.roomId,
            true
        );

        expect(
            screen.getByRole('link', {
                name: 'Return',
            })
        ).toHaveAttribute(
            'href',
            `/rooms/${testRoom.roomId}`
        );
    });


    it('does not allow joining a full room when spectators are disabled', () => {
        renderRoomCard({
            ...testRoom,
            playerCount: 2,
            allowSpectators: false,
        });

        expect(
            screen.queryByRole('button', {
                name: 'Join',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole('link', {
                name: 'Spectate',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByText('Room full')
        ).toBeInTheDocument();
    });

    it('shows Watch for a public spectatable game', () => {
        const gameId =
            '990b4709-4b29-4540-8fdb-c864b2bf35f5';

        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Playing,
            gameId,
        });

        expect(
            screen.getByRole('link', {
                name: 'Watch',
            })
        ).toHaveAttribute(
            'href',
            `/games/${gameId}?spectate=1`
        );
    });

    it('does not offer Watch for private rooms', () => {
        renderRoomCard({
            ...testRoom,
            visibility: RoomVisibility.Private,
            hasPassword: true,
            status: RoomStatus.Playing,
            gameId: '990b4709-4b29-4540-8fdb-c864b2bf35f5',
        });

        expect(
            screen.queryByRole('link', {
                name: 'Watch',
            })
        ).not.toBeInTheDocument();
    });


    it('allows joining a finished room with an empty slot', async () => {
        const user = userEvent.setup();
        const onJoin = vi.fn();

        renderRoomCard(
            {
                ...testRoom,
                status: RoomStatus.Finished,
                playerCount: 1,
                gameId: 'previous-game-id',
            },
            onJoin
        );

        await user.click(
            screen.getByRole('button', {
                name: 'Join',
            })
        );

        expect(onJoin).toHaveBeenCalledOnce();

        expect(
            screen.getByText('Between Matches')
        ).toBeInTheDocument();
    });

    it('does not allow joining a full finished room', () => {
        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Finished,
            playerCount: 2,
        });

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


    it('hides Watch when spectators are disabled', () => {
        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Playing,
            visibility: RoomVisibility.Public,
            allowSpectators: false,
            gameId: 'game-001',
        });

        expect(
            screen.queryByRole('link', {
                name: 'Watch',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByText('Watch unavailable')
        ).toBeInTheDocument();
    });

    it('hides Watch if there is no active game ID', () => {
        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Playing,
            visibility: RoomVisibility.Public,
            allowSpectators: true,
            gameId: null,
        });

        expect(
            screen.queryByRole('link', {
                name: 'Watch',
            })
        ).not.toBeInTheDocument();
    });


    it('allows spectating between matches', () => {
        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Finished,
            playerCount: 2,
            gameId: 'previous-game-id',
        });

        expect(
            screen.getByRole('link', {
                name: 'Spectate',
            })
        ).toHaveAttribute(
            'href',
            `/rooms/${testRoom.roomId}/watch`
        );

        expect(
            screen.queryByRole('link', {
                name: 'Watch',
            })
        ).not.toBeInTheDocument();
    });



    it('shows Join and Spectate in an eligible waiting room', () => {
        renderRoomCard({
            ...testRoom,
            status: RoomStatus.Waiting,
            visibility: RoomVisibility.Public,
            allowSpectators: true,
            playerCount: 1,
            gameId: null,
        });

        expect(
            screen.getByRole('button', {
                name: 'Join',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Spectate',
            })
        ).toHaveAttribute(
            'href',
            `/rooms/${testRoom.roomId}/watch`
        );
    });


    it('allows spectating a full waiting room', () => {
        renderRoomCard({
            ...testRoom,
            playerCount: 2,
            status: RoomStatus.Waiting,
            allowSpectators: true,
        });

        expect(
            screen.queryByRole('button', {
                name: 'Join',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Spectate',
            })
        ).toHaveAttribute(
            'href',
            `/rooms/${testRoom.roomId}/watch`
        );
    });


    it('does not allow public spectating of a private waiting room', () => {
        renderRoomCard({
            ...testRoom,
            visibility: RoomVisibility.Private,
            allowSpectators: true,
            status: RoomStatus.Waiting,
            playerCount: 1,
        });

        expect(
            screen.queryByRole('link', {
                name: 'Spectate',
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: 'Join',
            })
        ).toBeInTheDocument();
    });


    it('allows anonymous visitors to choose Join', () => {
        render(
            <MemoryRouter>
                <table>
                    <tbody>
                        <RoomCard
                            room={testRoom}
                            currentRoomId={null}
                            hasActiveRoom={false}
                            isJoining={false}
                            loginRequired={false}
                            onJoin={vi.fn()}
                        />
                    </tbody>
                </table>
            </MemoryRouter>
        );

        expect(
            screen.getByRole('button', {
                name: 'Join',
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('link', {
                name: 'Log In to Play',
            })
        ).not.toBeInTheDocument();
    });



});