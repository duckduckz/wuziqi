import { useNavigate } from 'react-router';
import { Home, Play, RotateCcw, UserRound } from 'lucide-react';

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
    showViewGame?: boolean;
}

export function PostGameActions({
    game,
    room,
    viewerUserId,
    showViewGame = true,
}: PostGameActionsProps) {
    const navigate = useNavigate();

    const isGamePlayer = Boolean(
        viewerUserId &&
        (
            viewerUserId === game.blackPlayerId ||
            viewerUserId === game.whitePlayerId
        )
    );

    const isRoomMember = Boolean(viewerUserId && room?.players.some(
            (player) => player.userId === viewerUserId
        )
    );

    const canReturnForNextMatch =
        isGamePlayer &&
        isRoomMember &&
        room?.status === RoomStatus.Finished;

    const opponentUserId =
        viewerUserId === game.blackPlayerId
            ? game.whitePlayerId
            : game.blackPlayerId;

    return (
        <div className="flex flex-wrap justify-center gap-3">
            <Button
                variant="outline"
                onClick={() => navigate('/lobby')}
            >
                <Home size={17} />
                Back to Lobby
            </Button>

            {canReturnForNextMatch && (
                <Button
                    onClick={() => {
                        navigate(`/rooms/${game.roomId}`, {
                            replace: true,
                            state: null,
                        });
                    }}
                >
                    <RotateCcw size={17} />
                    Play Again
                </Button>
            )}

            {showViewGame && (
                <Button
                    variant="outline"
                    onClick={() => {
                        navigate(`/games/${game.gameId}`);
                    }}
                >
                    <Play size={17} />
                    View Game
                </Button>
            )}

            {isGamePlayer && (
                <Button
                    variant="outline"
                    onClick={() => {
                        navigate(`/players/${opponentUserId}`);
                    }}
                >
                    <UserRound size={17} />
                    Opponent Profile
                </Button>
            )}
        </div>
    );
}