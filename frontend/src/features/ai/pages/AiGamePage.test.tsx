import {
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';

import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';

import {
    MemoryRouter,
    Route,
    Routes,
} from 'react-router';

import {
    AiDifficulty,
    GameStatus,
    type AiMatch,
} from '@/types/api';

import { aiApi } from '../api/aiApi';
import { AiGamePage } from './AiGamePage';

vi.mock('../api/aiApi', () => ({
    aiApi: {
        getAiGame: vi.fn(),
        placeAiMove: vi.fn(),
        resignAiGame: vi.fn(),
    },
}));

const match: AiMatch = {
    id: 'match-001',
    userId: 'user-001',
    difficulty: AiDifficulty.Intermediate,
    status: GameStatus.Active,
    result: null,
    lastMoveNumber: 0,
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    moves: [],
};

beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute('open', '');
    };

    HTMLDialogElement.prototype.close = function () {
        this.removeAttribute('open');
    };
});

beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(aiApi.getAiGame).mockResolvedValue(match);
});

function renderAiGame() {
    const client = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
            mutations: {
                retry: false,
            },
        },
    });

    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter
                initialEntries={['/ai/match-001']}
            >
                <Routes>
                    <Route
                        path="/ai/:matchId"
                        element={<AiGamePage />}
                    />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('AiGamePage', () => {
    it('loads the AI game with an interactive board', async () => {
        renderAiGame();

        expect(
            await screen.findByRole('button', {
                name: 'H8, empty',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText(/your turn/i)
        ).toBeInTheDocument();
    });

    it('submits the correct expected move number', async () => {
        vi.mocked(aiApi.placeAiMove).mockResolvedValue({
            ...match,
            lastMoveNumber: 2,
            moves: [
                {
                    id: 'move-1',
                    moveNumber: 1,
                    isBot: false,
                    row: 7,
                    column: 7,
                    createdAt: match.startedAt,
                },
                {
                    id: 'move-2',
                    moveNumber: 2,
                    isBot: true,
                    row: 7,
                    column: 8,
                    createdAt: match.startedAt,
                },
            ],
        });

        renderAiGame();

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'H8, empty',
            })
        );

        await waitFor(() => {
            expect(aiApi.placeAiMove).toHaveBeenCalledWith(
                'match-001',
                {
                    row: 7,
                    column: 7,
                    expectedMoveNumber: 0,
                }
            );
        });

        expect(
            await screen.findByText('2 moves played')
        ).toBeInTheDocument();
    });

    it('requires confirmation before resigning', async () => {
        renderAiGame();

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'Resign',
            })
        );

        expect(
            aiApi.resignAiGame
        ).not.toHaveBeenCalled();

        expect(
            screen.getByRole('button', {
                name: 'Confirm Resign',
            })
        ).toBeInTheDocument();
    });
});