import {
    useEffect,
    useId,
    useRef,
    type MouseEvent,
    type ReactNode,
    type SyntheticEvent,
} from 'react';

import { X } from 'lucide-react';

interface ModalProps {
    open: boolean;
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
    onClose: () => void;
    closeOnBackdrop?: boolean;
    size?: 'default' | 'wide';
}

export function Modal({
    open,
    title,
    description,
    children,
    footer,
    onClose,
    closeOnBackdrop = true,
    size = 'default',
}: ModalProps) {
    const dialogRef =
        useRef<HTMLDialogElement>(null);

    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, [open]);

    function handleBackdropClick(
        event: MouseEvent<HTMLDialogElement>
    ): void {
        if (
            closeOnBackdrop &&
            event.target === event.currentTarget
        ) {
            onClose();
        }
    }

    function handleCancel(
        event: SyntheticEvent<HTMLDialogElement>
    ): void {

        event.preventDefault();

        if (closeOnBackdrop) {
            onClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className={
                size === 'wide'
                    ? 'arena-dialog arena-dialog--wide ink-dialog'
                    : 'arena-dialog ink-dialog'
            }
            data-ink-theme="light"
            aria-labelledby={titleId}
            aria-describedby={
                description
                    ? descriptionId
                    : undefined
            }
            onCancel={handleCancel}
            onClick={handleBackdropClick}
        >
            <div className="ink-dialog__inner">
                <header className="ink-dialog__header">
                    <div className="ink-dialog__heading">
                        <h2
                            id={titleId}
                            className="ink-dialog__title"
                        >
                            {title}
                        </h2>

                        {description && (
                            <p
                                id={descriptionId}
                                className="ink-dialog__description"
                            >
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="ink-dialog__close"
                        aria-label="Close dialog"
                        onClick={onClose}
                    >
                        <X
                            size={19}
                            aria-hidden="true"
                        />
                    </button>
                </header>

                <div className="ink-dialog__body">
                    {children}
                </div>

                {footer && (
                    <footer className="ink-dialog__footer">
                        {footer}
                    </footer>
                )}
            </div>
        </dialog>
    );
}
