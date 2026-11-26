import type {
    ProfilePrivacySettings,
    ChangePasswordRequest,
    RequestEmailChangeRequest,
    ConfirmEmailChangeRequest,
    DeleteAccountRequest,
    AccountDeletionAvailability,
} from '@/types/api';

import { httpClient } from './httpClient';

export const settingsApi = {
    async getPrivacy(
        signal?: AbortSignal
    ): Promise<ProfilePrivacySettings> {
        const response = await httpClient.get<
            ProfilePrivacySettings
        >(
            '/settings/privacy',
            { signal }
        );

        return response.data;
    },

    async updatePrivacy(
        settings: ProfilePrivacySettings
    ): Promise<ProfilePrivacySettings> {
        const response = await httpClient.put<
            ProfilePrivacySettings
        >(
            '/settings/privacy',
            settings
        );

        return response.data;
    },

    async changePassword(
        request: ChangePasswordRequest
    ): Promise<void> {
        await httpClient.post(
            '/auth/account/change-password',
            request
        );
    },

    async requestEmailChange(
        request: RequestEmailChangeRequest
    ): Promise<void> {
        await httpClient.post(
            '/auth/account/change-email/request',
            request
        );
    },

    async confirmEmailChange(
        request: ConfirmEmailChangeRequest
    ): Promise<void> {
        await httpClient.post(
            '/auth/account/change-email/confirm',
            request
        );
    },

    async deleteAccount(
        request: DeleteAccountRequest
    ): Promise<void> {
        await httpClient.post(
            '/auth/account/delete',
            request
        );
    },

    async getDeletionAvailability(
        signal?: AbortSignal
    ): Promise<AccountDeletionAvailability> {
        const response = await httpClient.get<
            AccountDeletionAvailability
        >(
            '/auth/account/deletion-availability',
            { signal }
        );

        return response.data;
    },
};