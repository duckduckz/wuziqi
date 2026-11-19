import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import type { AxiosResponse } from 'axios';

import { httpClient } from '@/lib/api/httpClient';

import { socialApi } from './socialApi';

vi.mock('@/lib/api/httpClient', () => ({
    httpClient: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
    },
}));

function mockResponse(data: unknown): AxiosResponse {
    return { data } as AxiosResponse;
}

beforeEach(() => {
    vi.clearAllMocks();
});

describe('socialApi', () => {
    it('fetches the current friend list', async () => {
        vi.mocked(httpClient.get).mockResolvedValue(
            mockResponse([])
        );

        await socialApi.getFriends();

        expect(httpClient.get).toHaveBeenCalledWith(
            '/social/friends',
            { signal: undefined }
        );
    });

    it('fetches received and sent requests separately', async () => {
        vi.mocked(httpClient.get).mockResolvedValue(
            mockResponse([])
        );

        await socialApi.getReceivedRequests();
        await socialApi.getSentRequests();

        expect(httpClient.get).toHaveBeenCalledWith(
            '/social/friend-requests/received',
            { signal: undefined }
        );

        expect(httpClient.get).toHaveBeenCalledWith(
            '/social/friend-requests/sent',
            { signal: undefined }
        );
    });

    it('sends a friend request to the correct user', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({})
        );

        await socialApi.sendFriendRequest('user-002');

        expect(httpClient.post).toHaveBeenCalledWith(
            '/social/friend-requests',
            {
                receiverUserId: 'user-002',
            }
        );
    });

    it('uses the correct accept and decline endpoints', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({})
        );

        await socialApi.acceptRequest('request-001');
        await socialApi.declineRequest('request-002');

        expect(httpClient.post).toHaveBeenCalledWith(
            '/social/friend-requests/request-001/accept'
        );

        expect(httpClient.post).toHaveBeenCalledWith(
            '/social/friend-requests/request-002/decline'
        );
    });

    it('cancels a pending sent request', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({})
        );

        await socialApi.cancelRequest('request-003');

        expect(httpClient.post).toHaveBeenCalledWith(
            '/social/friend-requests/request-003/cancel'
        );
    });

    it('removes a friend', async () => {
        vi.mocked(httpClient.delete).mockResolvedValue(
            mockResponse(undefined)
        );

        await socialApi.removeFriend('user-002');

        expect(httpClient.delete).toHaveBeenCalledWith(
            '/social/friends/user-002'
        );
    });

    it('blocks and unblocks a user', async () => {
        vi.mocked(httpClient.post).mockResolvedValue(
            mockResponse({})
        );

        vi.mocked(httpClient.delete).mockResolvedValue(
            mockResponse(undefined)
        );

        await socialApi.blockUser('user-003');
        await socialApi.unblockUser('user-003');

        expect(httpClient.post).toHaveBeenCalledWith(
            '/social/blocks',
            {
                blockedUserId: 'user-003',
            }
        );

        expect(httpClient.delete).toHaveBeenCalledWith(
            '/social/blocks/user-003'
        );
    });
});