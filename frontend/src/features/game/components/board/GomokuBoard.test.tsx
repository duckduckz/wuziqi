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

import { GomokuBoard } from './GomokuBoard';

import type {
    BoardStone,
    BoardWinningLine,
} from '../../types/board';

const stones: BoardStone[] = [
    {
        id: 'move-1',
        row: 7,
        column: 7,
        color: 'black',
        moveNumber: 1,
    },
];

const winningLine: BoardWinningLine = {
    start: {
        row: 7,
        column: 3,
    },
    end: {
        row: 7,
        column: 7,
    },
};

describe('GomokuBoard Phase 7', () => {
    it('renders all 225 interactive intersections', () => {
        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                onPlaceStone={vi.fn()}
            />
        );

        expect(
            screen.getAllByRole('button')
        ).toHaveLength(225);
    });

    it('draws exactly 15 horizontal and 15 vertical lines', () => {
        const { container } = render(
            <GomokuBoard
                mode="preview"
                stones={[]}
            />
        );

        expect(
            container.querySelectorAll(
                '[data-board-grid-line="horizontal"]'
            )
        ).toHaveLength(15);

        expect(
            container.querySelectorAll(
                '[data-board-grid-line="vertical"]'
            )
        ).toHaveLength(15);
    });

    it('draws all nine star points', () => {
        const { container } = render(
            <GomokuBoard
                mode="preview"
                stones={[]}
            />
        );

        expect(
            container.querySelectorAll(
                '[data-board-star-point]'
            )
        ).toHaveLength(9);

        expect(
            container.querySelector(
                '[data-board-star-point="7:7"]'
            )
        ).toBeInTheDocument();
    });

    it('preserves uniform SVG scaling', () => {
        render(
            <GomokuBoard
                mode="preview"
                stones={[]}
            />
        );

        const board = screen.getByRole('img', {
            name: /read-only gomoku board/i,
        });

        expect(board).toHaveAttribute(
            'viewBox',
            '0 0 572 560'
        );

        expect(board).toHaveAttribute(
            'preserveAspectRatio',
            'xMidYMid meet'
        );
    });

    it('submits the exact backend position for H8', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'H8, empty',
            })
        );

        expect(onPlaceStone).toHaveBeenCalledWith({
            row: 7,
            column: 7,
        });
    });

    it('maps board corners correctly', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'A15, empty',
            })
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'O1, empty',
            })
        );

        expect(onPlaceStone).toHaveBeenNthCalledWith(
            1,
            {
                row: 0,
                column: 0,
            }
        );

        expect(onPlaceStone).toHaveBeenNthCalledWith(
            2,
            {
                row: 14,
                column: 14,
            }
        );
    });

    it('prevents placement on occupied intersections', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="interactive"
                stones={stones}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'H8, occupied',
            })
        );

        expect(
            onPlaceStone
        ).not.toHaveBeenCalled();
    });

    it('supports keyboard placement with Enter', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        fireEvent.keyDown(
            screen.getByRole('button', {
                name: 'H8, empty',
            }),
            {
                key: 'Enter',
            }
        );

        expect(onPlaceStone).toHaveBeenCalledWith({
            row: 7,
            column: 7,
        });
    });

    it('supports keyboard placement with Space', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        fireEvent.keyDown(
            screen.getByRole('button', {
                name: 'H8, empty',
            }),
            {
                key: ' ',
            }
        );

        expect(onPlaceStone).toHaveBeenCalledWith({
            row: 7,
            column: 7,
        });
    });

    it('shows the last confirmed move marker', () => {
        const { container } = render(
            <GomokuBoard
                mode="finished"
                stones={stones}
                lastMoveId="move-1"
                interactive={false}
            />
        );

        expect(
            container.querySelector(
                '[data-board-last-move="7:7"]'
            )
        ).toBeInTheDocument();
    });

    it('draws a confirmed winning line', () => {
        const { container } = render(
            <GomokuBoard
                mode="finished"
                stones={stones}
                winningLine={winningLine}
                interactive={false}
            />
        );

        expect(
            container.querySelector(
                '[data-board-winning-line="true"]'
            )
        ).toBeInTheDocument();
    });

    it('does not render a winning line when none exists', () => {
        const { container } = render(
            <GomokuBoard
                mode="finished"
                stones={stones}
                winningLine={null}
                interactive={false}
            />
        );

        expect(
            container.querySelector(
                '[data-board-winning-line]'
            )
        ).not.toBeInTheDocument();
    });

    it('keeps preview mode read-only', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="preview"
                stones={[]}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);

        expect(
            onPlaceStone
        ).not.toHaveBeenCalled();
    });

    it('keeps spectators read-only even if interactive is true', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                mode="spectator"
                stones={stones}
                interactive
                onPlaceStone={onPlaceStone}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);
    });

    it('keeps finished matches read-only', () => {
        render(
            <GomokuBoard
                mode="finished"
                stones={stones}
                interactive
                onPlaceStone={vi.fn()}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);
    });

    it('requires explicit business permission', () => {
        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive={false}
                onPlaceStone={vi.fn()}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);
    });

    it('disables placement while submitting', () => {
        render(
            <GomokuBoard
                mode="interactive"
                stones={[]}
                interactive
                isSubmitting
                onPlaceStone={vi.fn()}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);

        expect(
            screen.getByText('Submitting move...')
        ).toBeInTheDocument();
    });

    it('creates unique stone gradients for each board', () => {
        const { container } = render(
            <>
                <GomokuBoard
                    mode="preview"
                    stones={stones}
                />

                <GomokuBoard
                    mode="preview"
                    stones={stones}
                />
            </>
        );

        const blackGradients =
            container.querySelectorAll(
                'radialGradient[id^="gomoku-black-"]'
            );

        expect(
            blackGradients
        ).toHaveLength(2);

        expect(
            blackGradients[0].id
        ).not.toBe(
            blackGradients[1].id
        );
    });

    it('supports the legacy interactive prop', () => {
        render(
            <GomokuBoard
                stones={[]}
                interactive
                onPlaceStone={vi.fn()}
            />
        );

        expect(
            screen.getAllByRole('button')
        ).toHaveLength(225);
    });
});
