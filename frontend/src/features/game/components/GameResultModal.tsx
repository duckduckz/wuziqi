import { Modal } from '@/components/ui';

import {
    type GameDetails,
    type Guid,
    type RoomDetails,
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
    return (
        <Modal
            open={open}
            title="Game Result"
            description="Final result, rating changes, and next steps."
            onClose={onClose}
            size="wide"
        >
            <GameResultScreen
                game={game}
                room={room}
                viewerUserId={viewerUserId}
                showViewGame
            />
        </Modal>
    );
}