import {
    ReportTargetType,
    type Guid,
} from '@/types/api';

import { httpClient } from '@/lib/api/httpClient';

export interface CreateReportRequest {
    targetType: ReportTargetType;
    targetEntityId: Guid;
    reason: string;
}

export const reportsApi = {
    async reportPlayer(
        userId: Guid,
        reason: string
    ): Promise<void> {
        const request: CreateReportRequest = {
            targetType: ReportTargetType.User,
            targetEntityId: userId,
            reason: reason.trim(),
        };

        await httpClient.post(
            '/reports',
            request
        );
    },
};
