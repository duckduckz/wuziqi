import { Flag, AlertTriangle } from 'lucide-react';
import { Button, Modal } from '@/components/ui';

interface ResignConfirmDialogProps {
    open: boolean;
    isSubmitting: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function ResignConfirmDialog({
    open,
    isSubmitting,
    error,
    onClose,
    onConfirm,
}: ResignConfirmDialogProps) {
    return (
        <Modal
            open={open}
            title="Resign from this match?"
            description="Your opponent will be declared the winner."
            onClose={onClose}
            closeOnBackdrop={!isSubmitting}
        >
            <div className="space-y-5">
                <div
                    className="
                        flex gap-3
                        border-l-4 border-ink-red
                        bg-ink-paper-dark/65
                        p-4
                    "
                >
                    <AlertTriangle
                        size={22}
                        className="
                            shrink-0
                            text-ink-red
                        "
                        aria-hidden="true"
                    />

                    <div className="space-y-2">
                        <p className="font-semibold text-ink-black">
                            This action cannot be undone.
                        </p>

                        <p className="text-sm leading-6 text-ink-panel-muted">
                            Resigning immediately ends the game.
                            Your opponent receives the victory,
                            and your statistics and rating
                            will be updated.
                        </p>
                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-ink-red"
                    >
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap justify-end gap-3">
                    <Button
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={onClose}
                    >
                        Keep Playing
                    </Button>

                    <Button
                        variant="danger"
                        isLoading={isSubmitting}
                        disabled={isSubmitting}
                        onClick={onConfirm}
                    >
                        <Flag
                            size={16}
                            aria-hidden="true"
                        />

                        Confirm Resign
                    </Button>
                </div>
            </div>
        </Modal>
    );
}