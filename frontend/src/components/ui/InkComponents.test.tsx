import '@testing-library/jest-dom/vitest';

import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react';

import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    Button,
    Panel,
    InkActionBanner,
    InkCheckbox,
    InkDivider,
    InkPagination,
    InkSectionTitle,
    InkSelect,
} from './index';

describe('Ink UI Components', () => {
    it('preserves button behavior with ink styling hooks', () => {
        const onClick = vi.fn();

        render(
            <div className="ink-ui">
                <Button
                    variant="danger"
                    onClick={onClick}
                >
                    Resign
                </Button>
            </div>
        );

        const button = screen.getByRole('button', {
            name: 'Resign',
        });

        expect(button).toHaveClass('ink-button');

        expect(button).toHaveAttribute(
            'data-variant',
            'danger'
        );

        fireEvent.click(button);

        expect(onClick).toHaveBeenCalledOnce();
    });

    it('renders ink panel and decorative elements', () => {
        const { container } = render(
            <div className="ink-ui">
                <Panel title="Game Information">
                    <InkDivider variant="diamond" />

                    <InkSectionTitle>
                        Players
                    </InkSectionTitle>
                </Panel>
            </div>
        );

        expect(
            screen.getByRole('heading', {
                name: 'Game Information',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('heading', {
                name: 'Players',
            })
        ).toBeInTheDocument();

        expect(
            container.querySelector('.ink-panel')
        ).not.toBeNull();

        expect(
            container.querySelector('.ink-divider__diamond')
        ).not.toBeNull();
    });

    it('supports interactive select and checkbox controls', () => {
        const onChange = vi.fn();

        render(
            <div className="ink-ui">
                <InkSelect
                    label="Room Status"
                    defaultValue=""
                >
                    <option value="">All</option>
                    <option value="waiting">Waiting</option>
                </InkSelect>

                <InkCheckbox
                    label="Friends only"
                    onChange={onChange}
                />
            </div>
        );

        const select = screen.getByRole('combobox', {
            name: 'Room Status',
        });

        fireEvent.change(select, {
            target: {
                value: 'waiting',
            },
        });

        expect(select).toHaveValue('waiting');

        const checkbox = screen.getByRole('checkbox', {
            name: 'Friends only',
        });

        fireEvent.click(checkbox);

        expect(onChange).toHaveBeenCalledOnce();
    });

    it('keeps the action banner clickable', () => {
        const onClick = vi.fn();

        render(
            <div className="ink-ui">
                <InkActionBanner
                    kind="create-room"
                    title="Create Room"
                    description="Start a game"
                    onClick={onClick}
                />
            </div>
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: /Create Room/i,
            })
        );

        expect(onClick).toHaveBeenCalledOnce();
    });

    it('supports pagination without exceeding boundaries', () => {
        const onPageChange = vi.fn();

        render(
            <div className="ink-ui">
                <InkPagination
                    page={1}
                    totalPages={3}
                    onPageChange={onPageChange}
                />
            </div>
        );

        const previous = screen.getByRole('button', {
            name: 'Previous',
        });

        const next = screen.getByRole('button', {
            name: 'Next',
        });

        expect(previous).toBeDisabled();

        fireEvent.click(next);

        expect(onPageChange).toHaveBeenCalledWith(2);
    });
});