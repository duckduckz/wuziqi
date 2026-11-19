import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { socialApi } from '../api/socialApi';
import { invalidateSocial } from '../utils/invalidateSocial';

export function useRemoveFriend() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: Guid) =>
            socialApi.removeFriend(userId),

        onSuccess: async () => {
            await invalidateSocial(queryClient);
        },
    });
}