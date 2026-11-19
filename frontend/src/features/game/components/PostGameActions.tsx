import { useNavigate } from 'react-router';

import {
    Home,
    Play,
    RotateCcw,
    Users,
} from 'lucide-react';

import { Button } from '@/components/ui';

import {
    RoomStatus,
    type GameDetails,
    type Guid,
    type RoomDetails,
} from '@/types/api';

interface PostGameActionsProps {
    game: GameDetails;
    room?: RoomDetails;
    viewerUserId?: Guid;
    onViewGame?: () => void;
}

export function PostGameActions({
    game,
    room,
    viewerUserId,
    onViewGame,
}: PostGameActionsProps) {
    const navigate = useNavigate();

    const isRoomMember = Boolean(
        viewerUserId &&
        room?.players.some(
            (player) => player.userId === viewerUserId
        )
    );

    const canReturnToRoom =
        isRoomMember &&
        room?.status !== RoomStatus.Closed;

    const canPrepareRematch =
        canReturnToRoom &&
        room?.status === RoomStatus.Finished &&
        room.gameId === game.gameId;

    function handleViewGame() {
        if (onViewGame) {
            onViewGame();
            return;
        }

        navigate(`/games/${game.gameId}`);
    }

    function handleReturnToRoom() {
        navigate(`/rooms/${game.roomId}`, {
            state: null,
        });
    }

    function handlePlayAgain() {
        navigate(`/rooms/${game.roomId}#rematch`, {
            state: null,
        });
    }

    return (
        <div className="flex flex-wrap justify-center gap-3">
            <Button
                variant="outline"
                onClick={() => navigate('/lobby')}
            >
                <Home size={17} />
                Back to Lobby
            </Button>

            {canReturnToRoom && (
                <Button
                    variant="outline"
                    onClick={handleReturnToRoom}
                >
                    <Users size={17} />
                    Return to Room
                </Button>
            )}

            {canPrepareRematch && (
                <Button
                    onClick={handlePlayAgain}
                    className="
                        shadow-[0_0_20px_rgba(34,211,238,0.4)]
                    "
                >
                    <RotateCcw size={17} />
                    Play Again
                </Button>
            )}

            <Button
                variant="outline"
                onClick={handleViewGame}
            >
                <Play size={17} />
                View Game
            </Button>
        </div>
    );
}
