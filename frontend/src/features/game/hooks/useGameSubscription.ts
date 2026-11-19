import { useEffect,useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { GameDetails, Guid } from '@/types/api';
import { queryKeys } from '@/lib/api/queryKeys';
import { onHubEvent } from '@/lib/realtime/hubEvents';

export function useGameSubscription(
    gameId: Guid | undefined,
    game: GameDetails | undefined
) {
    const queryClient = useQueryClient();

    // const [expectedMoveNumber, setExpectedMoveNumber] = useState<number | null>(null);
    const [gap, setGap] = useState<{
        gameId: Guid;
        moveNumber: number;
    } | null>(null);

    useEffect(() => {
        if (!gameId) {
            return;
        }

        const unsubscribe = onHubEvent('game', 'MovePlaced', (event) => {
            if (event.gameId !== gameId) {
                return;
            }

            const snapshot = queryClient.getQueryData<GameDetails>(queryKeys.games.detail(gameId));

            if (!snapshot) {
                return;
            }

            if (event.moveNumber <= snapshot.lastMoveNumber) {
                return;
            }

            if (event.moveNumber > snapshot.lastMoveNumber + 1) {
                setGap({gameId, moveNumber: event.moveNumber});

                void queryClient.invalidateQueries({
                    queryKey: queryKeys.games.detail(gameId),
                });
            }
        });

        return unsubscribe;
    }, [gameId, queryClient]);

    const hasEventGap =
        gap !== null &&
         gap.gameId === gameId &&
        (game?.lastMoveNumber ?? 0) < gap.moveNumber;

    return {
        hasEventGap,
    };
}