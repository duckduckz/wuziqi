import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react';

import {
    RoomStatus,
    RoomVisibility,
    type RoomDetails,
} from '@/types/api';

import { StartGameButton } from './StartGameButton';

const baseRoom: RoomDetails = {
    id: 'room-id',
    name: 'Test Room',
    hostUserId: 'host-id',
    visibility: RoomVisibility.Public,
    status: RoomStatus.Waiting,
    allowSpectators: true,
    hasPassword: false,
    playerCount: 1,
    maxPlayers: 2,
    players: [],
    gameId: null,
    createdAt: '2026-11-18T12:00:00Z',
    startedAt: null,
    finishedAt: null,
    closedAt: null,
    spectatorCount: 0,
    isQuickMatch: false,
};

describe('StartGameButton', () => {

    it('disables start when only one player exists', () => {
        const onStart = vi.fn();

        render(
            <StartGameButton
                room={baseRoom}
                isHost
                isStarting={false}
                onStart={onStart}
            />
        );

        const startButton = screen.getByRole('button', {
            name: /waiting for opponent/i,
        });

        expect(startButton).toBeDisabled();

        fireEvent.click(startButton);

        expect(onStart).not.toHaveBeenCalled();
    });

    it('allows the host to start with two players', () => {
        const onStart = vi.fn();

        render(
            <StartGameButton
                room={{
                    ...baseRoom,
                    playerCount: 2,
                }}
                isHost
                isStarting={false}
                onStart={onStart}
            />
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: /start game/i,
            })
        );

        expect(onStart).toHaveBeenCalledOnce();
    });

    it('does not show start controls to guests', () => {
        render(
            <StartGameButton
                room={{
                    ...baseRoom,
                    playerCount: 2,
                }}
                isHost={false}
                isStarting={false}
                onStart={vi.fn()}
            />
        );

        expect(
            screen.queryByRole('button', {
                name: /start game/i,
            })
        ).not.toBeInTheDocument();

        expect(
            screen.getByText(/waiting for the host/i)
        ).toBeInTheDocument();
    });

    it('does not show start controls after the game starts', () => {
        const { container } = render(
            <StartGameButton
                room={{
                    ...baseRoom,
                    status: RoomStatus.Playing,
                    playerCount: 2,
                }}
                isHost
                isStarting={false}
                onStart={vi.fn()}
            />
        );

        expect(container).toBeEmptyDOMElement();
    });


    it('allows the host to start a rematch', () => {
        const onStart = vi.fn();

        render(
            <StartGameButton
                room={{
                    ...baseRoom,
                    status: RoomStatus.Finished,
                    playerCount: 2,
                    gameId: 'previous-game-id',
                }}
                isHost
                isStarting={false}
                onStart={onStart}
            />
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: /play again/i,
            })
        );

        expect(onStart).toHaveBeenCalledOnce();
    });

    it('does not start a rematch with one player', () => {
        const onStart = vi.fn();

        render(
            <StartGameButton
                room={{
                    ...baseRoom,
                    status: RoomStatus.Finished,
                    playerCount: 1,
                    gameId: 'previous-game-id',
                }}
                isHost
                isStarting={false}
                onStart={onStart}
            />
        );

        expect(
            screen.getByRole('button', {
                name: /waiting for opponent/i,
            })
        ).toBeDisabled();

        expect(onStart).not.toHaveBeenCalled();
    });

});
