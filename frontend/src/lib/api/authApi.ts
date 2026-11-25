import type {
  AuthResponse,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@/types/api';

import { tokenStore } from '@/lib/auth/tokenStore';
import {
  httpClient,
  refreshSession,
} from './httpClient';

export const authApi = {
    async register(
        request: RegisterRequest
    ): Promise<AuthResponse> {
        const response =
            await httpClient.post<AuthResponse>(
                '/auth/register',
                request
            );

        tokenStore.setSession(response.data);

        return response.data;
    },

    async login(request: LoginRequest): Promise<AuthResponse> {
        const response =
            await httpClient.post<AuthResponse>(
                '/auth/login',
                request
            );

        tokenStore.setSession(response.data);

        return response.data;
    },

    async restoreSession(): Promise<AuthResponse> {
        return refreshSession();
    },

    async me(): Promise<AuthUser> {
        const response =
            await httpClient.get<AuthUser>(
                '/auth/me'
            );

        return response.data;
    },

    async logout(): Promise<void> {
        await httpClient.post<void>(
            '/auth/logout'
        );

        tokenStore.clearSession();
    },

    async logoutAll(): Promise<void> {
        await httpClient.post<void>(
            '/auth/logout-all'
        );

        tokenStore.clearSession();
    },

    async forgotPassword( request: ForgotPasswordRequest): Promise<void> {
        await httpClient.post(
            '/auth/forgot-password',
            request
        );
    },

    async resetPassword(request: ResetPasswordRequest): Promise<void> {
        await httpClient.post(
            '/auth/reset-password',
            request
        );
    },


    async createGuestSession(): Promise<AuthResponse> {
        const response = await httpClient.post<AuthResponse>(
            '/auth/guest'
        );

        return response.data;
    },

};
