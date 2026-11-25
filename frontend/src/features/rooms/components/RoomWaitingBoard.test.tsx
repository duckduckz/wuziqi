import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    render,
    screen,
} from '@testing-library/react';

import { RoomWaitingBoard } from './RoomWaitingBoard';

describe('RoomWaitingBoard', () => {
    it('renders the shared board in read-only mode', () => {
        render(
            <div className="ink-ui ink-room">
                <RoomWaitingBoard />
            </div>
        );

        expect(
            screen.getByRole('img', {
                name: /read-only gomoku board/i,
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole('group', {
                name: /interactive gomoku board/i,
            })
        ).not.toBeInTheDocument();
    });
});