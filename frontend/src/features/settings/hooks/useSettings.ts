import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { useNavigate } from 'react-router';

import type {
    Guid,
    ProfilePrivacySettings,
    ChangePasswordRequest,
    RequestEmailChangeRequest,
    ConfirmEmailChangeRequest,
    DeleteAccountRequest,
} from '@/types/api';

import { settingsApi } from '@/lib/api/settingsApi';
import { queryKeys } from '@/lib/api/queryKeys';

import { tokenStore } from '@/lib/auth/tokenStore';

import { useAuthStore } from '@/features/auth/store/authStore';

import { disconnectAll } from '@/lib/realtime/connectionManager';
import { resetSubscriptionIntents } from '@/lib/realtime/subscriptions';

export function useProfilePrivacy(
    userId: Guid
) {
    return useQuery({
        queryKey: queryKeys.settings.privacy(userId),

        queryFn: ({ signal }) =>
            settingsApi.getPrivacy(signal),

        staleTime: 30_000,
    });
}

export function useUpdatePrivacy(
    userId: Guid
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (
            settings: ProfilePrivacySettings
        ) => settingsApi.updatePrivacy(settings),

        onSuccess: async (settings) => {
            queryClient.setQueryData(
                queryKeys.settings.privacy(userId),
                settings
            );

            await queryClient.invalidateQueries({
                queryKey: ['players'],
            });
        },
    });
}

function useEndAccountSession() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return async () => {
        tokenStore.clearSession();

        resetSubscriptionIntents();

        try {
            await disconnectAll();
        } finally {
            await queryClient.cancelQueries();

            queryClient.clear();

            useAuthStore
                .getState()
                .setAnonymous();

            navigate('/login', {
                replace: true,
            });
        }
    };
}

export function useChangePassword() {
    const endSession = useEndAccountSession();

    return useMutation({
        mutationFn: (
            request: ChangePasswordRequest
        ) => settingsApi.changePassword(request),

        retry: false,
        gcTime: 0,

        onSuccess: async () => {
            await endSession();
        },
    });
}

export function useRequestEmailChange() {
    return useMutation({
        mutationFn: (
            request: RequestEmailChangeRequest
        ) => settingsApi.requestEmailChange(request),

        retry: false,
        gcTime: 0,
    });
}

export function useConfirmEmailChange() {
    const endSession = useEndAccountSession();

    return useMutation({
        mutationFn: (
            request: ConfirmEmailChangeRequest
        ) => settingsApi.confirmEmailChange(request),

        retry: false,
        gcTime: 0,

        onSuccess: async () => {
            await endSession();
        },
    });
}

export function useDeleteAccount() {
    const endSession = useEndAccountSession();

    return useMutation({
        mutationFn: (
            request: DeleteAccountRequest
        ) => settingsApi.deleteAccount(request),

        retry: false,
        gcTime: 0,

        onSuccess: async () => {
            await endSession();
        },
    });

}

export function useAccountDeletionAvailability(
    userId: Guid
) {
    return useQuery({
        queryKey:
            queryKeys.settings.deletionAvailability(
                userId
            ),

        queryFn: ({ signal }) =>
            settingsApi.getDeletionAvailability(
                signal
            ),

        staleTime: 30_000,
    });
}