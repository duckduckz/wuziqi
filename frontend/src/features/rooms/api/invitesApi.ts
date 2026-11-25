import type {
    Guid,
    IsoDateTime,
    GameInvite,
    GameInviteStatus,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export interface GameInviteResult {
    id: Guid;
    inviterUserId: Guid;
    inviteeUserId: Guid;
    roomId: Guid;
    status: GameInviteStatus;
    createdAt: IsoDateTime;
    expiresAt: IsoDateTime | null;
    respondedAt: IsoDateTime | null;
}

export interface AcceptedInviteResult {
    inviteId: Guid;
    roomId: Guid;
    gameId: Guid | null;
}

export const invitesApi = {
    async sendInvite(
        roomId: Guid,
        inviteeUserId: Guid
    ): Promise<GameInviteResult> {
        const response =
            await httpClient.post<GameInviteResult>(
                '/invites',
                {
                    roomId,
                    inviteeUserId,
                }
            );

        return response.data;
    },

    async getReceivedInvites(
        signal?: AbortSignal
    ): Promise<GameInvite[]> {
        const response =
            await httpClient.get<GameInvite[]>(
                '/invites/received',
                { signal }
            );

        return response.data;
    },

    async acceptInvite(
        inviteId: Guid
    ): Promise<AcceptedInviteResult> {
        const response =
            await httpClient.post<AcceptedInviteResult>(
                `/invites/${inviteId}/accept`
            );

        return response.data;
    },

    async declineInvite(
        inviteId: Guid
    ): Promise<GameInviteResult> {
        const response =
            await httpClient.post<GameInviteResult>(
                `/invites/${inviteId}/decline`
            );

        return response.data;
    },
};