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
            return 'Leaving an active game counts as a forfeit. Your opponent will win and may continue using the room.';
        }

        if (roomStatus === RoomStatus.Waiting && isHost) {
            return 'You are the host. Leaving before the first match closes the waiting room.';
        }

        if (roomStatus === RoomStatus.Finished && isHost) {
            return 'Leaving transfers ownership to the remaining player. If nobody remains, the room will close.';
        }

        if (roomStatus === RoomStatus.Finished) {
            return 'You will leave this room. The remaining player can stay, chat, and play another match.';
        }

        return 'You will leave the room and return to the lobby.';
    }


    return (
        <Modal
            open={open}
            title="Leave Room?"
            description={getDescription()}
            closeOnBackdrop={!isLeaving}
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
                        className="ink-room__error"
                    >
                        {error}
                    </p>
                )}

                <div className="ink-room__form-actions">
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