import { Play, RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui';
import { RoomStatus, type RoomDetails } from '@/types/api';

interface StartGameButtonProps {
    room: RoomDetails;
    isHost: boolean;
    isStarting: boolean;
    onStart: () => void;
}

export function StartGameButton({
    room,
    isHost,
    isStarting,
    onStart,
}: StartGameButtonProps) {
    const isWaiting = room.status === RoomStatus.Waiting;

    const isPostGame = room.status === RoomStatus.Finished;

    const canPrepareGame = isWaiting || isPostGame;

    if (!canPrepareGame) {
        return null;
    }

    if (!isHost) {
        return (
            <p className="text-center text-sm text-slate-300">
                {isPostGame
                    ? 'Waiting for the host to start the next match.'
                    : 'Waiting for the host to start the game.'}
            </p>
        );
    }

    const hasTwoPlayers =
        room.playerCount === room.maxPlayers;

    const canStart = hasTwoPlayers && !isStarting;

    return (
        <div className="space-y-3 text-center">
            <Button
                size="lg"
                disabled={!canStart}
                isLoading={isStarting}
                onClick={onStart}
                className="w-full max-w-sm"
            >
                {isPostGame ? (
                    <RotateCcw size={18} />
                ) : (
                    <Play size={18} />
                )}

                {!hasTwoPlayers
                    ? 'Waiting for Opponent'
                    : isPostGame
                        ? 'Play Again'
                        : 'Start Game'}
            </Button>

            <p className="text-xs text-slate-300">
                {!hasTwoPlayers
                    ? 'Another player must join before the match can start.'
                    : isPostGame
                        ? 'Start a fresh match in this same room.'
                        : 'Both players have joined. You can start the match.'}
            </p>
        </div>
    );
}
