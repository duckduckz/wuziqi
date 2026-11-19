import { useRef } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AiMatch, Guid, PlaceAiMoveRequest } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';

import { aiApi } from '../api/aiApi';

export function useAiMove(matchId: Guid | undefined) {
    const queryClient = useQueryClient();
    const submittingRef = useRef(false);

    const moveMutation = useMutation({
        mutationFn: (request: PlaceAiMoveRequest) => {
            if (!matchId) {
                throw new Error('AI match ID is missing.');
            }

            return aiApi.placeAiMove(
                matchId,
                request
            );
        },

        onSuccess: (match: AiMatch) => {
            queryClient.setQueryData(
                queryKeys.ai.detail(match.id),
                match
            );

            void queryClient.invalidateQueries({
                queryKey: queryKeys.ai.recent(),
            });
        },

        onError: () => {
            if (matchId) {
                void queryClient.invalidateQueries({
                    queryKey: queryKeys.ai.detail(matchId),
                });
            }
        },
    });

    const resignMutation = useMutation({
        mutationFn: () => {
            if (!matchId) {
                throw new Error('AI match ID is missing.');
            }

            return aiApi.resignAiGame(matchId);
        },

        onSuccess: (match: AiMatch) => {
            queryClient.setQueryData(
                queryKeys.ai.detail(match.id),
                match
            );

            void queryClient.invalidateQueries({
                queryKey: queryKeys.ai.recent(),
            });
        },
    });

    function submitMove(
        request: PlaceAiMoveRequest
    ): void {
        if (
            !matchId ||
            submittingRef.current ||
            moveMutation.isPending ||
            resignMutation.isPending
        ) {
            return;
        }

        submittingRef.current = true;

        moveMutation.mutate(request, {
            onSettled: () => {
                submittingRef.current = false;
            },
        });
    }

    return {
        submitMove,
        moveMutation,
        resignMutation,
    };
}