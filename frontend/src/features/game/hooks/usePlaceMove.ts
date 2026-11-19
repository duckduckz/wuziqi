import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Guid, PlaceMoveRequest } from '@/types/api';
import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';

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

        onSettled: async () => {
            if (!gameId) {
                return;
            }

            // on success and conflict, fetch the authoritative game state. 
            await queryClient.invalidateQueries({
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