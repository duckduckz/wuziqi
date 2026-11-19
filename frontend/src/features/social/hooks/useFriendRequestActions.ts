import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { socialApi } from '../api/socialApi';
import { invalidateSocial } from '../utils/invalidateSocial';

export type FriendRequestAction =
    | 'accept'
    | 'decline'
    | 'cancel';

export interface FriendRequestActionInput {
    requestId: Guid;
    action: FriendRequestAction;
}

export function useFriendRequestActions() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            requestId,
            action,
        }: FriendRequestActionInput) => {
            switch (action) {
                case 'accept':
                    return socialApi.acceptRequest(requestId);

                case 'decline':
                    return socialApi.declineRequest(requestId);

                case 'cancel':
                    return socialApi.cancelRequest(requestId);
            }
        },

        onSuccess: async () => {
            await invalidateSocial(queryClient);
        },
    });
}