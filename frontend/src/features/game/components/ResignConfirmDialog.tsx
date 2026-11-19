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
                        flex gap-3 rounded-xl
                        border border-rose-400/30
                        bg-rose-500/10 p-4
                    "
                >
                    <AlertTriangle
                        size={22}
                        className="shrink-0 text-rose-300"
                    />

                    <div className="space-y-1">
                        <p className="font-semibold text-white">
                            This action cannot be undone.
                        </p>

                        <p className="text-sm text-slate-300">
                            Resigning immediately ends the game.
                            Your opponent receives the victory,
                            and your statistics and rating will
                            be updated.
                        </p>
                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-rose-300"
                    >
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3">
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
                        onClick={onConfirm}
                    >
                        <Flag size={16} />
                        Confirm Resign
                    </Button>
                </div>
            </div>
        </Modal>
    );
}