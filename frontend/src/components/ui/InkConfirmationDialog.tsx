import { Button } from './Button';
import { Modal } from './Modal';

interface InkConfirmationDialogProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    isLoading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export function InkConfirmationDialog({
    open,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    danger = false,
    isLoading = false,
    onConfirm,
    onClose,
}: InkConfirmationDialogProps) {
    return (
        <Modal
            open={open}
            title={title}
            description={message}
            onClose={onClose}
            closeOnBackdrop={!isLoading}
            footer={
                <>
                    <Button
                        variant="outline"
                        disabled={isLoading}
                        onClick={onClose}
                    >
                        {cancelLabel}
                    </Button>

                    <Button
                        variant={danger ? 'danger' : 'primary'}
                        isLoading={isLoading}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <div className="text-sm text-ink-panel-muted">
                Please confirm your choice.
            </div>
        </Modal>
    );
}