import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { MemoryRouter } from 'react-router';

import { GameResult, type GameHistoryItem } from '@/types/api';

import { MatchHistoryTable } from './MatchHistoryTable';

const match: GameHistoryItem = {
    gameId: 'game-1',
    roomId: 'room-1',
    opponentUserId: 'player-2',
    opponentUsername: 'player002',
    opponentDisplayName: 'Player Two',
    playedBlack: true,
    result: GameResult.BlackWin,
    winnerUserId: 'player-1',
    moveCount: 9,
    startedAt: '2026-11-19T10:00:00Z',
    finishedAt: '2026-11-19T10:05:00Z',
    isPublicReplay: false,
};

describe('MatchHistoryTable', () => {
    it('displays the opponent and result', () => {
        render(
            <MemoryRouter>
                <MatchHistoryTable
                    matches={[match]}
                    profileUserId="player-1"
                    viewerUserId="player-1"
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('Player Two')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Victory')
        ).toBeInTheDocument();

        expect(
            screen.getByText('9 moves')
        ).toBeInTheDocument();
    });

    it('shows a replay link to a participant', () => {
        render(
            <MemoryRouter>
                <MatchHistoryTable
                    matches={[match]}
                    profileUserId="player-1"
                    viewerUserId="player-1"
                />
            </MemoryRouter>
        );

        expect(
            screen.getByRole('link', {
                name: 'View match against Player Two',
            })
        ).toHaveAttribute(
            'href',
            '/games/game-1'
        );
    });

    it('hides a private replay from other players', () => {
        render(
            <MemoryRouter>
                <MatchHistoryTable
                    matches={[match]}
                    profileUserId="player-1"
                    viewerUserId="player-3"
                />
            </MemoryRouter>
        );

        expect(
            screen.queryByRole('link', {
                name: 'View match against Player Two',
            })
        ).not.toBeInTheDocument();
    });

    it('displays an empty state', () => {
        render(
            <MemoryRouter>
                <MatchHistoryTable
                    matches={[]}
                    profileUserId="player-1"
                />
            </MemoryRouter>
        );

        expect(
            screen.getByText('No matches found.')
        ).toBeInTheDocument();
    });
});