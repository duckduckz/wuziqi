import '@testing-library/jest-dom/vitest';
import {fireEvent, render,screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import { Button } from './Button';

describe('Button', () => {
    it('renders its label', () => {
        render(<Button>Create Room</Button>);

        expect(
            screen.getByRole('button', {
                name: 'Create Room',
            })
        ).toBeInTheDocument();
    });

    it('calls onClick when clicked', () => {
        const onClick = vi.fn();

        render(
            <Button onClick={onClick}>
                Join Room
            </Button>
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Join Room',
            })
        );

        expect(onClick).toHaveBeenCalledOnce();
    });

    it('does not allow clicking when disabled', () => {
        const onClick = vi.fn();

        render(
            <Button disabled onClick={onClick}>
                Start Game
            </Button>
        );

        const button = screen.getByRole('button', {name: 'Start Game'});

        expect(button).toBeDisabled();

        fireEvent.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });

    it('disables itself while loading', () => {
        render(
        <Button isLoading>
            Saving
        </Button>
        );

        const button = screen.getByRole('button', {name: /Saving/i});

        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
    });
});
