import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AiDifficulty } from '@/types/api';
import { AiSetupPage } from './AiSetupPage';

const { createGameMutate } = vi.hoisted(() => ({
    createGameMutate: vi.fn(),
}));

vi.mock('../hooks/useCreateAiGame', () => ({
    useCreateAiGame: () => ({
        mutate: createGameMutate,
        isPending: false,
        isError: false,
    }),
}));

vi.mock('../components/RecentAiMatches', () => ({
    RecentAiMatches: () => (
        <div>Recent matches content</div>
    ),
}));

beforeEach(() => {
    vi.clearAllMocks();
});

function renderPage() {
    return render(
        <MemoryRouter initialEntries={['/play']}>
            <AiSetupPage />
        </MemoryRouter>
    );
}

describe('AiSetupPage ink theme', () => {
    it('renders the ink setup page', () => {
        const { container } = renderPage();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Play',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('navigation', {
                name: 'Play modes',
            })
        ).toBeInTheDocument();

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
                name: 'Solo Play',
            })
        ).toHaveAttribute(
            'aria-current',
            'page'
        );

        expect(
            screen.getByRole('link', {
                name: 'Find Opponent',
            })
        ).toHaveAttribute(
            'href',
            '/play/find-opponent'
        );

        expect(
            container.querySelector(
                'img[src="/assets/ink/decorations/mountain-silhouette.webp"]'
            )
        ).toBeInTheDocument();
    });

    it('renders three difficulty options', () => {
        renderPage();

        expect(
            screen.getByRole('button', {
                name: /Beginner/i,
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: /Intermediate/i,
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', {
                name: /Advanced/i,
            })
        ).toBeInTheDocument();
    });

    it('selects Beginner by default', () => {
        renderPage();

        expect(
            screen.getByRole('button', {
                name: /Beginner/i,
            })
        ).toHaveAttribute(
            'aria-pressed',
            'true'
        );
    });

    it('changes difficulty on click', () => {
        renderPage();

        const advanced = screen.getByRole(
            'button',
            {
                name: /Advanced/i,
            }
        );

        fireEvent.click(advanced);

        expect(advanced).toHaveAttribute(
            'aria-pressed',
            'true'
        );

        expect(
            screen.getByRole('button', {
                name: /Beginner/i,
            })
        ).toHaveAttribute(
            'aria-pressed',
            'false'
        );
    });

    it('starts a game with the selected difficulty', () => {
        renderPage();

        fireEvent.click(
            screen.getByRole('button', {
                name: /Intermediate/i,
            })
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: /^Start$/i,
            })
        );

        expect(
            createGameMutate
        ).toHaveBeenCalledWith(
            AiDifficulty.Intermediate
        );
    });

    it('preserves the recent matches section', () => {
        renderPage();

        expect(
            screen.getByText(
                'Recent matches content'
            )
        ).toBeInTheDocument();
    });
});