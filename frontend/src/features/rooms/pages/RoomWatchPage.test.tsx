
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    render,
    screen,
} from '@testing-library/react';

import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';

import {
    MemoryRouter,
    Route,
    Routes,
    useLocation,
} from 'react-router';

import {
    RoomStatus,
    RoomVisibility,
    type RoomDetails,
} from '@/types/api';

import { roomsApi } from '@/lib/api/roomsApi';
import { RoomWatchPage } from './RoomWatchPage';

vi.mock('@/lib/api/roomsApi', () => ({
    roomsApi: {
        getRoom: vi.fn(),
    },
}));

const testRoom: RoomDetails = {
    id: 'room-001',
    name: 'Test Spectator Room',
    hostUserId: 'player-black',
    visibility: RoomVisibility.Public,
    status: RoomStatus.Waiting,
    allowSpectators: true,
    hasPassword: false,
    playerCount: 1,
    maxPlayers: 2,
    players: [
        {
            userId: 'player-black',
            userName: 'BlackPlayer',
            displayName: 'Black Player',
            isHost: true,
            joinedAt: '2026-11-19T12:00:00Z',
        },
    ],
    gameId: null,
    createdAt: '2026-11-19T12:00:00Z',
    startedAt: null,
    finishedAt: null,
    closedAt: null,
    spectatorCount: 0,
    isQuickMatch: false,
};

function GameRouteProbe() {
    const location = useLocation();

    return (
        <div data-testid="game-route">
            {location.pathname}
            {location.search}
        </div>
    );
}

beforeEach(() => {
    vi.clearAllMocks();
});

function renderWatchPage(room: RoomDetails) {
    vi.mocked(roomsApi.getRoom).mockResolvedValue(room);

    const client = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter
                initialEntries={[
                    `/rooms/${room.id}/watch`,
                ]}
            >
                <Routes>
                    <Route
                        path="/rooms/:roomId/watch"
                        element={<RoomWatchPage />}
                    />

                    <Route
                        path="/games/:gameId"
                        element={<GameRouteProbe />}
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('RoomWatchPage', () => {
    it('shows a waiting room without player controls', async () => {
        renderWatchPage(testRoom);

        expect(
            await screen.findByText(
                'Waiting for the match to start'
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText(/without occupying a player slot/i)
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', {
                name: 'Stop Watching',
            })
        ).toHaveAttribute('href', '/lobby');

        expect(
            screen.queryByRole('button', {
                name: /start game/i,
            })
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole('button', {
                name: /resign/i,
            })
        ).not.toBeInTheDocument();
    });

    it('opens the live game as a spectator', async () => {
        const gameId = 'game-002';

        renderWatchPage({
            ...testRoom,
            status: RoomStatus.Playing,
            playerCount: 2,
            gameId,
        });

        expect(
            await screen.findByTestId('game-route')
        ).toHaveTextContent(
            `/games/${gameId}?spectate=1`
        );
    });

    it('does not allow watching when spectators are disabled', async () => {
        renderWatchPage({
            ...testRoom,
            allowSpectators: false,
        });

        expect(
            await screen.findByText(
                'Spectator access unavailable'
            )
        ).toBeInTheDocument();
    });

    it('does not allow watching a private room', async () => {
        renderWatchPage({
            ...testRoom,
            visibility: RoomVisibility.Private,
        });

        expect(
            await screen.findByText(
                'Spectator access unavailable'
            )
        ).toBeInTheDocument();
    });
});
