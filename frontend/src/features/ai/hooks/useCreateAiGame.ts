import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useNavigate } from 'react-router';

import type { AiDifficulty, AiMatch } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';

import { aiApi } from '../api/aiApi';

export function useCreateAiGame() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: (difficulty: AiDifficulty) =>
            aiApi.createAiGame({ difficulty }),

        onSuccess: (match: AiMatch) => {
            queryClient.setQueryData(
                queryKeys.ai.detail(match.id),
                match
            );

            void queryClient.invalidateQueries({
                queryKey: queryKeys.ai.all,
            });

            navigate(`/ai/${match.id}`);
        },
    });
}