import { Button, Modal } from '@/components/ui';

import { RoomStatus } from '@/types/api';

interface LeaveRoomDialogProps {
    open: boolean;
    roomStatus: RoomStatus;
    isHost: boolean;
    isLeaving: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export function LeaveRoomDialog({
    open,
    roomStatus,
    isHost,
    isLeaving,
    error,
    onClose,
    onConfirm,
}: LeaveRoomDialogProps) {
    function getDescription(): string {
        if (roomStatus === RoomStatus.Playing) {
            return 'Leaving an active game counts as a forfeit. Your opponent will win.';
        }

        if (roomStatus === RoomStatus.Waiting && isHost) {
            return 'You are the host. Leaving will close this room and remove both players.';
        }

        return 'You will leave this room and return to the lobby.';
    }

    return (
        <Modal
            open={open}
            title="Leave Room?"
            description={getDescription()}
            onClose={() => {
                if (!isLeaving) {
                    onClose();
                }
            }}
        >
            <div className="space-y-5">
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
                        disabled={isLeaving}
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="danger"
                        isLoading={isLeaving}
                        onClick={() => {
                            void onConfirm().catch(() => undefined);
                        }}
                    >
                        Confirm Leave
                    </Button>
                </div>
            </div>
        </Modal>
    );
}