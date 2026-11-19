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

import type { BoardStone } from '../../types/board';

const stones: BoardStone[] = [
    {
        id: 'move-1',
        row: 7,
        column: 7,
        color: 'black',
        moveNumber: 1,
    },
];

describe('GomokuBoard', () => {
    it('renders an interactive 15x15 board', () => {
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

    it('submits the correct zero-based position', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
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

    it('does not allow placement on occupied positions', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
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

        expect(onPlaceStone).not.toHaveBeenCalled();
    });

    it('supports placing a stone with Enter', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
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

    it('is read-only when interaction is disabled', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                stones={stones}
                interactive={false}
                onPlaceStone={onPlaceStone}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);

        expect(onPlaceStone).not.toHaveBeenCalled();
    });

    it('disables interactions during submission', () => {
        const onPlaceStone = vi.fn();

        render(
            <GomokuBoard
                stones={[]}
                interactive
                isSubmitting
                onPlaceStone={onPlaceStone}
            />
        );

        expect(
            screen.queryAllByRole('button')
        ).toHaveLength(0);
    });
});