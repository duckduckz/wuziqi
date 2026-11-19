import {
    useEffect,
    useRef,
    type MouseEvent,
    type SyntheticEvent,
} from 'react';

import { X } from 'lucide-react';

import type {
    GameDetails,
    Guid,
    RoomDetails,
} from '@/types/api';

import { GameResultScreen } from './GameResultScreen';

interface GameResultModalProps {
    open: boolean;
    game: GameDetails;
    room?: RoomDetails;
    viewerUserId?: Guid;
    onClose: () => void;
}

export function GameResultModal({
    open,
    game,
    room,
    viewerUserId,
    onClose,
}: GameResultModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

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
        if (event.target === event.currentTarget) {
            onClose();
        }
    }

    function handleCancel(
        event: SyntheticEvent<HTMLDialogElement>
    ): void {
        // keep native escape handling synchronized
        event.preventDefault();
        onClose();
    }

    return (
        <dialog
            ref={dialogRef}
            className="arena-result-dialog"
            aria-label="Game result"
            onCancel={handleCancel}
            onClick={handleBackdropClick}
        >
            <div className="relative">
                <button
                    type="button"
                    autoFocus
                    aria-label="Close game result"
                    onClick={onClose}
                    className="
                        absolute right-4 top-4 z-20
                        flex h-10 w-10 items-center
                        justify-center rounded-full
                        border border-sky-300/50
                        bg-[#06132d]/85 text-white
                        transition
                        hover:border-cyan-300
                        hover:bg-[#102c58]
                    "
                >
                    <X size={21} />
                </button>

                <GameResultScreen
                    game={game}
                    room={room}
                    viewerUserId={viewerUserId}
                    onViewGame={onClose}
                />
            </div>
        </dialog>
    );
}
