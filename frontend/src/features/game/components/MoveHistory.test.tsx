import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { GameMove } from '@/types/api';
import { MoveHistory } from './MoveHistory';

const moves: GameMove[] = [
    {
        id: 'move-1',
        moveNumber: 1,

        row: 7,
        column: 7,

        playerUserId: 'black-player',

        createdAt: '2026-11-21T10:01:00Z',
    },
    {
        id: 'move-2',
        moveNumber: 2,

        row: 7,
        column: 8,

        playerUserId: 'white-player',

        createdAt: '2026-11-21T10:02:00Z',
    },
];

describe('MoveHistory ink design', () => {
    it('renders real move coordinates', () => {
        render(
            <div className="ink-ui ink-game">
                <MoveHistory
                    moves={moves}
                    blackPlayerId="black-player"
                />
            </div>
        );

        expect(
            screen.getByText('Move History')
        ).toBeInTheDocument();

        expect(
            screen.getByText('H8')
        ).toBeInTheDocument();

        expect(
            screen.getByText('I8')
        ).toBeInTheDocument();
    });

    it('shows black and white move indicators', () => {
        render(
            <div className="ink-ui ink-game">
                <MoveHistory
                    moves={moves}
                    blackPlayerId="black-player"
                />
            </div>
        );

        expect(
            screen.getByLabelText('Black')
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText('White')
        ).toBeInTheDocument();
    });

    it('renders an empty state before the first move', () => {
        render(
            <div className="ink-ui ink-game">
                <MoveHistory
                    moves={[]}
                    blackPlayerId="black-player"
                />
            </div>
        );

        expect(
            screen.getByText('No moves yet.')
        ).toBeInTheDocument();
    });
});