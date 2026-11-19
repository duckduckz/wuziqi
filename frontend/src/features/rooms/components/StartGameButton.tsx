import { Play } from 'lucide-react';

import { Button } from '@/components/ui';

import {
    RoomStatus,
    type RoomDetails,
} from '@/types/api';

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

    const canStart =
        isHost &&
        isWaiting &&
        room.playerCount === room.maxPlayers;

    if (!isWaiting) {
        return null;
    }

    if (!isHost) {
        return (
            <p className="text-center text-sm text-slate-300">
                Waiting for the host to start the game.
            </p>
        );
    }

    return (
        <div className="space-y-2 text-center">
            <Button
                size="lg"
                disabled={!canStart}
                isLoading={isStarting}
                onClick={onStart}
                className="w-full max-w-sm"
            >
                <Play size={18} />

                {canStart
                    ? 'Start Game'
                    : 'Waiting for Player 2'}
            </Button>

            <p className="text-xs text-slate-300">
                {canStart
                    ? 'Both players have joined. You can start the match.'
                    : 'Two players are required to start the match.'}
            </p>
        </div>
    );
}