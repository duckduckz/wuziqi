import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoomStatus, RoomVisibility } from '@/types/api';
import { RoomFilters } from './RoomFilters';

describe('RoomFilters', () => {
    it('passes numeric status values to the parent', async () => {
        const user = userEvent.setup();

        const onStatusChange = vi.fn();

        render(
            <RoomFilters
                status={undefined}
                visibility={undefined}
                onStatusChange={onStatusChange}
                onVisibilityChange={vi.fn()}
            />
        );

        await user.selectOptions(
            screen.getByRole('combobox', {
                name: 'Filter room status',
            }),
            String(RoomStatus.Playing)
        );

        expect(onStatusChange).toHaveBeenCalledWith(
            RoomStatus.Playing
        );
    });

    it('passes private visibility to the parent', async () => {
        const user = userEvent.setup();

        const onVisibilityChange = vi.fn();

        render(
            <RoomFilters
                status={undefined}
                visibility={undefined}
                onStatusChange={vi.fn()}
                onVisibilityChange={onVisibilityChange}
            />
        );

        await user.selectOptions(
            screen.getByRole('combobox', {
                name: 'Filter room visibility',
            }),
            String(RoomVisibility.Private)
        );

        expect(onVisibilityChange).toHaveBeenCalledWith(
            RoomVisibility.Private
        );
    });
});