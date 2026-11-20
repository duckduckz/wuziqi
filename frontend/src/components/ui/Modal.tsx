import {useEffect, useId, useRef, type MouseEvent, type ReactNode} from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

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
    const dialogRef = useRef<HTMLDialogElement>(null);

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
    ) {
        if (
            closeOnBackdrop &&
            event.target === event.currentTarget
        ) {
            event.currentTarget.close();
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
            aria-labelledby={titleId}
            aria-describedby={
                description ? descriptionId : undefined
            }
            onClose={onClose}
            onClick={handleBackdropClick}
        >
            <div className="p-5 sm:p-6">
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                        <h2
                            id={titleId}
                            className="
                                ink-dialog__title
                                text-xl font-bold text-white
                            "
                        >
                            {title}
                        </h2>

                        {description && (
                            <p
                                id={descriptionId}
                                className="
                                    ink-dialog__description
                                    mt-2 text-sm text-slate-400
                                "
                            >
                                {description}
                            </p>
                        )}
                    </div>

                    <IconButton
                        autoFocus
                        icon={<X size={20} />}
                        label="Close dialog"
                        onClick={() =>
                            dialogRef.current?.close()
                        }
                    />
                </div>

                <div>
                    {children}
                </div>

                {footer && (
                    <div
                        className="
                            ink-dialog__footer
                            mt-6 flex justify-end gap-3
                            border-t border-white/10 pt-4
                        "
                    >
                        {footer}
                    </div>
                )}
            </div>
        </dialog>
    );
}