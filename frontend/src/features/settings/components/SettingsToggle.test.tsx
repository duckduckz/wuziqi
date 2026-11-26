import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { render, screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { SettingsToggle } from './SettingsToggle';

describe('SettingsToggle', () => {
    it('renders an enabled privacy preference', () => {
        render(
            <SettingsToggle
                label="Show biography"
                description="Display your public biography."
                checked={true}
                onChange={vi.fn()}
            />
        );

        expect(
            screen.getByRole('switch', {
                name: 'Show biography',
            })
        ).toHaveAttribute(
            'aria-checked',
            'true'
        );
    });

    it('renders a disabled privacy preference', () => {
        render(
            <SettingsToggle
                label="Show biography"
                description="Display your public biography."
                checked={false}
                onChange={vi.fn()}
            />
        );

        expect(
            screen.getByRole('switch', {
                name: 'Show biography',
            })
        ).toHaveAttribute(
            'aria-checked',
            'false'
        );
    });

    it('requests the opposite preference value', async () => {
        const user = userEvent.setup();

        const onChange = vi.fn();

        render(
            <SettingsToggle
                label="Show biography"
                description="Display your public biography."
                checked={true}
                onChange={onChange}
            />
        );

        await user.click(
            screen.getByRole('switch', {
                name: 'Show biography',
            })
        );

        expect(onChange).toHaveBeenCalledWith(
            false
        );
    });

    it('prevents changes while saving', async () => {
        const user = userEvent.setup();

        const onChange = vi.fn();

        render(
            <SettingsToggle
                label="Show biography"
                description="Display your public biography."
                checked={true}
                disabled
                onChange={onChange}
            />
        );

        const toggle = screen.getByRole(
            'switch',
            {
                name: 'Show biography',
            }
        );

        expect(toggle).toBeDisabled();

        await user.click(toggle);

        expect(onChange).not.toHaveBeenCalled();
    });
});