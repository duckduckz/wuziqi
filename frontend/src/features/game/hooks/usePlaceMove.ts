import { useRef } from 'react';

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import type {
    GameDetails,
    Guid,
    PlaceMoveRequest,
} from '@/types/api';

import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';

import { applyPlaceMoveResult } from '@/lib/realtime/gameStateCache';

export function usePlaceMove(gameId: Guid | undefined) {
    const queryClient = useQueryClient();
    const submittingRef = useRef(false);

    const mutation = useMutation({
        mutationFn: (position: PlaceMoveRequest) => {
            if (!gameId) {
                throw new Error('Game ID is missing.');
            }

            return gamesApi.placeMove(gameId, position);
        },

        onSuccess: (result) => {
            const key = queryKeys.games.detail(result.gameId);

            // display move only after the backend confirms it.
            queryClient.setQueryData<GameDetails>(
                key,
                (current) => applyPlaceMoveResult(
                    current,
                    result
                )
            );
        },

        onSettled: () => {
            if (!gameId) {
                return;
            }

            // reconcile with the authoritative server state.no block mutation completion on this refetch.
            void queryClient.invalidateQueries({
                queryKey: queryKeys.games.detail(gameId),
            });
        },
    });

    function submitMove(position: PlaceMoveRequest): void {
        if (!gameId || submittingRef.current) {
            return;
        }

        submittingRef.current = true;

        mutation.mutate(position, {
            onSettled: () => {
                submittingRef.current = false;
            },
        });
    }

    return {
        ...mutation,
        submitMove,
    };
}
