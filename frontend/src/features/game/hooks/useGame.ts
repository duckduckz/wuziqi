import { useQuery } from '@tanstack/react-query';

import {
    GameStatus,
    type Guid,
} from '@/types/api';

import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';

export function useGame(gameId: Guid | undefined) {
    return useQuery({
        queryKey: queryKeys.games.detail(
            gameId ?? 'missing'
        ),

        queryFn: ({ signal }) => {
            if (!gameId) {
                throw new Error('Game ID is required.');
            }

            return gamesApi.getGame(gameId, signal);
        },

        enabled: Boolean(gameId),

        staleTime: 2_000,

        // recover after returning to an inactive browser tab.
        refetchOnWindowFocus: 'always',
        refetchOnReconnect: true,

        // here keep checking while the game is active, even when the browser window is unfocused.
        refetchIntervalInBackground: true,

        refetchInterval: (query) => {
            const currentGame = query.state.data;

            if (!currentGame) {
                return 3_000;
            }

            return currentGame.status === GameStatus.Finished
                ? false
                : 3_000;
        },

        retry: 1,
    });
}
