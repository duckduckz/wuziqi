import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { useNavigate } from 'react-router';

import type {
    Guid,
    Notification,
} from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import {
    useAuthStore,
} from '@/features/auth/store/authStore';

import {
    socialApi,
} from '@/features/social/api/socialApi';

import {
    invitesApi,
} from '@/features/rooms/api/invitesApi';

import {
    notificationApi,
} from '@/lib/api/notificationsApi';

import { queryKeys } from '@/lib/api/queryKeys';
import { toast } from 'sonner';
import { toApiError } from '@/lib/api/apiError';

export type NotificationAction =
    | {
        kind: 'read';
        notification: Notification;
    }
    | {
        kind: 'read-all';
    }
    | {
        kind: 'open';
        notification: Notification;
        destination: string;
    }
    | {
        kind: 'friend';
        notification: Notification;
        requestId: Guid;
        response: 'accept' | 'decline';
    }
    | {
        kind: 'invite';
        notification: Notification;
        inviteId: Guid;
        response: 'accept' | 'decline';
    };

interface NotificationActionResult {
    message: string;
    destination?: string;
    readFailed?: boolean;
}

interface NotificationActionOptions {
    feedback?: 'inline' | 'toast';
}

export function useNotificationActions(
    options: NotificationActionOptions = {}
) {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const {
        user,
        isRegistered,
    } = useAuth();

    const userId = user?.id;

    function sessionStillCurrent(): boolean {
        const current =
            useAuthStore.getState();

        return (
            Boolean(userId) &&
            current.status === 'authenticated' &&
            current.user?.id === userId
        );
    }

    async function refreshRelatedData(
        input: NotificationAction
    ): Promise<void> {
        const tasks: Promise<void>[] = [
            queryClient.invalidateQueries({
                queryKey:
                    queryKeys.notifications.all,
            }),
        ];

        if (input.kind === 'friend') {
            tasks.push(
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.friends,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.receivedRequests,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.sentRequests,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.social.friendsPresence,
                }),

                queryClient.invalidateQueries({
                    queryKey: ['players', 'online'],
                })
            );
        }

        if (input.kind === 'invite') {
            tasks.push(
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.invites.received,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.rooms.all,
                })
            );

            if (userId) {
                tasks.push(
                    queryClient.invalidateQueries({
                        queryKey:
                            queryKeys.players.profile(userId),
                    })
                );
            }
        }

        await Promise.all(tasks);
    }

    async function markAfterResponse(
        notification: Notification
    ): Promise<boolean> {
        if (notification.readAt !== null) {
            return true;
        }

        if (!sessionStillCurrent()) {
            return false;
        }

        try {
            await notificationApi.markRead(
                notification.id
            );

            return true;
        } catch {
            return false;
        }
    }

    return useMutation<
        NotificationActionResult,
        Error,
        NotificationAction
    >({
        mutationFn: async (input) => {
            if (
                !isRegistered ||
                !sessionStillCurrent()
            ) {
                throw new Error(
                    'A registered session is required.'
                );
            }

            switch (input.kind) {
                case 'read': {
                    if (
                        input.notification.readAt === null
                    ) {
                        await notificationApi.markRead(
                            input.notification.id
                        );
                    }

                    return {
                        message: 'Notification marked as read.',
                    };
                }

                case 'read-all': {
                    const result =
                        await notificationApi.markAllRead();

                    return {
                        message:
                            `${result.markedRead} notifications marked as read.`,
                    };
                }


                case 'open': {
                    const read =
                        await markAfterResponse(
                            input.notification
                        );

                    return {
                        message: 'Notification opened.',
                        destination: input.destination,
                        readFailed: !read,
                    };
                }


                case 'friend': {
                    if (input.response === 'accept') {
                        await socialApi.acceptRequest(
                            input.requestId
                        );
                    } else {
                        await socialApi.declineRequest(
                            input.requestId
                        );
                    }

                    const read =
                        await markAfterResponse(
                            input.notification
                        );

                    return {
                        message:
                            input.response === 'accept'
                                ? 'Friend request accepted.'
                                : 'Friend request declined.',

                        readFailed: !read,
                    };
                }

                case 'invite': {
                    if (input.response === 'accept') {
                        const result =
                            await invitesApi.acceptInvite(
                                input.inviteId
                            );

                        const read =
                            await markAfterResponse(
                                input.notification
                            );

                        return {
                            message:
                                'Game invitation accepted.',

                            destination: result.gameId
                                ? `/games/${result.gameId}`
                                : `/rooms/${result.roomId}`,

                            readFailed: !read,
                        };
                    }

                    await invitesApi.declineInvite(
                        input.inviteId
                    );

                    const read =
                        await markAfterResponse(
                            input.notification
                        );

                    return {
                        message:
                            'Game invitation declined.',

                        readFailed: !read,
                    };
                }
            }
        },

        retry: false,


        onSuccess: async (result, input) => {
            if (!sessionStillCurrent()) {
                return;
            }

            await refreshRelatedData(input);

            if (!sessionStillCurrent()) {
                return;
            }

            if (
                result.readFailed &&
                result.destination
            ) {
                toast.warning(
                    'The notification could not be marked as read.'
                );
            }

            if (result.destination) {
                navigate(result.destination);
            }
        },



        onError: async (error, input) => {
            if (!sessionStillCurrent()) {
                return;
            }

            if (options.feedback === 'toast') {
                toast.error(
                    toApiError(error).message
                );
            }

            await refreshRelatedData(input);
        },

    });
}