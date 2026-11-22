import {
    beforeAll,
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

import { Modal } from './Modal';

beforeAll(() => {
    HTMLDialogElement.prototype.showModal =
        function () {
            this.setAttribute('open', '');
        };

    HTMLDialogElement.prototype.close =
        function () {
            this.removeAttribute('open');
        };
});

describe('Ink Modal', () => {
    it('renders a light ink dialog', () => {
        render(
            <Modal
                open
                title="Test Dialog"
                description="Test description"
                onClose={vi.fn()}
            >
                <p>Dialog content</p>
            </Modal>
        );

        const dialog =
            screen.getByRole('dialog');

        expect(dialog).toHaveClass(
            'ink-dialog'
        );

        expect(dialog).toHaveAttribute(
            'data-ink-theme',
            'light'
        );

        expect(
            screen.getByText('Test Dialog')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Dialog content')
        ).toBeInTheDocument();
    });

    it('closes using the close button', () => {
        const onClose = vi.fn();

        render(
            <Modal
                open
                title="Test Dialog"
                onClose={onClose}
            >
                Content
            </Modal>
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Close dialog',
            })
        );

        expect(
            onClose
        ).toHaveBeenCalledOnce();
    });

    it('requests closing on Escape', () => {
        const onClose = vi.fn();

        render(
            <Modal
                open
                title="Test Dialog"
                onClose={onClose}
            >
                Content
            </Modal>
        );


        fireEvent(
            screen.getByRole('dialog'),
            new Event('cancel', {
                bubbles: false,
                cancelable: true,
            })
        );


        expect(
            onClose
        ).toHaveBeenCalledOnce();
    });

    it('prevents Escape while an operation is pending', () => {
        const onClose = vi.fn();

        render(
            <Modal
                open
                title="Saving Changes"
                closeOnBackdrop={false}
                onClose={onClose}
            >
                Saving...
            </Modal>
        );

        fireEvent(
            screen.getByRole('dialog'),
            new Event('cancel', {
                bubbles: false,
                cancelable: true,
            })
        );

        expect(
            onClose
        ).not.toHaveBeenCalled();
    });

    it('requests closing when the backdrop is clicked', () => {
        const onClose = vi.fn();

        render(
            <Modal
                open
                title="Test Dialog"
                onClose={onClose}
            >
                Content
            </Modal>
        );

        fireEvent.click(
            screen.getByRole('dialog')
        );

        expect(
            onClose
        ).toHaveBeenCalledOnce();
    });

    it('does not close when backdrop closing is disabled', () => {
        const onClose = vi.fn();

        render(
            <Modal
                open
                title="Saving Changes"
                closeOnBackdrop={false}
                onClose={onClose}
            >
                Saving...
            </Modal>
        );

        fireEvent.click(
            screen.getByRole('dialog')
        );

        expect(
            onClose
        ).not.toHaveBeenCalled();
    });
});
