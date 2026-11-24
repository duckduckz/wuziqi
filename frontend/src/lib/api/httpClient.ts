import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { AuthResponse } from '@/types/api';
import { tokenStore } from '@/lib/auth/tokenStore';
import { toApiError } from './apiError';
import { notifySessionExpired } from '@/lib/auth/sessionEvents';

//base config

const apiConfig = {
    baseURL: '/api',
    withCredentials: true,
    timeout: 15_000,
};

export const httpClient = axios.create(apiConfig);
const refreshClient = axios.create(apiConfig);
type RetryableRequest = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

const noRefreshPaths = new Set([
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/auth/guest',
]);

let refreshPromise: Promise<AuthResponse> | null = null;

export function refreshSession(): Promise<AuthResponse> {
    if (!refreshPromise) {
        refreshPromise = refreshClient
            .post<AuthResponse>('/auth/refresh')
            .then((response) => {
                tokenStore.setSession(response.data);
                return response.data;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise
}

// add current access token to api request
httpClient.interceptors.request.use((config) => {
    const accessToken = tokenStore.getAccessToken();
    
    if (accessToken) {
        config.headers.set('Authorization', `Bearer ${accessToken}`);
    } else {
        config.headers.delete('Authorization');
    }
    return config;
});

// handle 401 response and standardize errors
httpClient.interceptors.response.use((response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error)) {
            return Promise.reject(toApiError(error));
        }

        const originalRequest = error.config as RetryableRequest | undefined;
        const status = error.response?.status;

        if (!originalRequest || status !== 401) {
            return Promise.reject(toApiError(error));
        }

        const requestPath = originalRequest.url?.split('?')[0] ?? '';

        if (originalRequest._retry) {
            tokenStore.clearSession();
            notifySessionExpired();

            return Promise.reject(toApiError(error));
        }

        if (
            originalRequest.signal?.aborted ||
            noRefreshPaths.has(requestPath)
        ) {
            return Promise.reject(toApiError(error));
        }

        // request only replayed once
        originalRequest._retry = true;

        try {
            const failedAuthorization = String(
                originalRequest.headers.get('Authorization') ?? ''
            );

            const latestToken = tokenStore.getAccessToken();
            let accessToken: string;

            // scenario of when another request may refresh token before 401 processed
            if (
                latestToken && failedAuthorization !== `Bearer ${latestToken}`
            ) {
                accessToken = latestToken;
            } else {
                const session = await refreshSession();
                accessToken = session.accessToken;
            }

            originalRequest.headers.set(
                'Authorization',
                `Bearer ${accessToken}`
            );
            return httpClient(originalRequest);
        } catch (refreshError) {
            const refreshWasRejected =
                axios.isAxiosError(refreshError) &&
                refreshError.response?.status === 401;

            if (refreshWasRejected) {
                tokenStore.clearSession();
                notifySessionExpired();
            }

            return Promise.reject(
                toApiError(refreshError)
            );
        }
    }
);

