import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';

// to retry only 1 temp failure, but not reqtry when
// invalid forms, unauthorized request, forbidden actions, missing resources, conflicts, rate limited requests
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
    if (failureCount >= 2) {
        return false;
    }

    if (!(error instanceof ApiError)) {
        return false;
    }    

    if (error.code === 'REQUEST_CANCELED') {
        return false;
    }

    // retry temp connect failures
    if (error.status === null) {
        return error.code === 'NETWORK_ERROR';
    }

    return [500, 502, 503, 504].includes(error.status);
}

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            retry: shouldRetryQuery,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
        },
        mutations: {
            retry: false,
        }
    }
});