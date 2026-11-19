import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { socialApi } from '../api/socialApi';
import { invalidateSocial } from '../utils/invalidateSocial';

export function useSendFriendRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: Guid) =>
            socialApi.sendFriendRequest(userId),

        onSuccess: async () => {
            await invalidateSocial(queryClient);
        },
    });
}