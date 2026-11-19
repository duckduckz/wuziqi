import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';

import { GameStatus, type GameDetails } from '@/types/api';

export function useReturnToRoomAfterGame(
    game: GameDetails | undefined,
    isPlayer: boolean
): void {
    const navigate = useNavigate();

    // check whether this browser actually observed this game while it was active.
    const observedActiveGameId = useRef<string | null>(
        null
    );

    useEffect(() => {
        if (!game || !isPlayer) {
            return;
        }

        if (game.status === GameStatus.Active) {
            observedActiveGameId.current = game.gameId;
            return;
        }

        if (
            game.status === GameStatus.Finished &&
            observedActiveGameId.current === game.gameId
        ) {
            observedActiveGameId.current = null;

            navigate(`/rooms/${game.roomId}`, {
                replace: true,
                state: {
                    justFinishedGameId: game.gameId,
                },
            });
        }
    }, [game, isPlayer, navigate]);
}