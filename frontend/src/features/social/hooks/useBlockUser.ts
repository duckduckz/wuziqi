import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { socialApi } from '../api/socialApi';
import { invalidateSocial } from '../utils/invalidateSocial';

export function useBlockUser() {
    const queryClient = useQueryClient();

    const block = useMutation({
        mutationFn: (userId: Guid) =>
            socialApi.blockUser(userId),

        onSuccess: async () => {
            await invalidateSocial(queryClient);
        },
    });

    const unblock = useMutation({
        mutationFn: (userId: Guid) =>
            socialApi.unblockUser(userId),

        onSuccess: async () => {
            await invalidateSocial(queryClient);
        },
    });

    return {
        block,
        unblock,
    };
}