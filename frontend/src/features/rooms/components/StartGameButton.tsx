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
    const isWaiting =
        room.status === RoomStatus.Waiting;

    const isPostGame =
        room.status === RoomStatus.Finished;

    const canPrepareGame =
        isWaiting || isPostGame;

    if (!canPrepareGame) {
        return null;
    }

    if (!isHost) {
        return (
            <p className="ink-room__start-hint">
                {isPostGame
                    ? 'Waiting for the host to start the next match.'
                    : 'Waiting for the host to start the game.'}
            </p>
        );
    }

    const hasTwoPlayers =
        room.playerCount === room.maxPlayers;

    const canStart =
        hasTwoPlayers &&
        !isStarting;

    return (
        <div className="ink-room__start-control">
            <Button
                size="lg"
                disabled={!canStart}
                isLoading={isStarting}
                onClick={onStart}
                className="ink-room__start-button"
            >
                {isPostGame ? (
                    <RotateCcw
                        size={18}
                        aria-hidden="true"
                    />
                ) : (
                    <Play
                        size={18}
                        aria-hidden="true"
                    />
                )}

                {!hasTwoPlayers
                    ? 'Waiting for Opponent'
                    : isPostGame
                        ? 'Play Again'
                        : 'Start Game'}
            </Button>

            <p className="ink-room__start-hint">
                {!hasTwoPlayers
                    ? 'Another player must join before the match can start.'
                    : isPostGame
                        ? 'Start a fresh match in this same room.'
                        : 'Both players have joined. You can start the match.'}
            </p>
        </div>
    );
}
