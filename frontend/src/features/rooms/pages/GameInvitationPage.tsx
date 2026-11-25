import { useParams, useNavigate, Link } from 'react-router';

import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import {
    ArrowLeft,
    Gamepad2,
    LoaderCircle,
    RefreshCw,
    Swords,
    TriangleAlert,
    X,
} from 'lucide-react';

import { toast } from 'sonner';

import { Avatar } from '@/components/ui';

import { GameInviteStatus, type Guid } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { useAuthStore } from '@/features/auth/store/authStore';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { invitesApi } from '../api/invitesApi';

import { formatNotificationTime } from '@/features/notifications/utils/notificationUtils';

type InvitationResponse =
    | 'accept'
    | 'decline';

interface InvitationResult {
    destination: string;
    message: string;
}

export function GameInvitationPage() {
    const { inviteId } = useParams<{
        inviteId: Guid;
    }>();

    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const {
        user,
        isRegistered,
    } = useAuth();

    const userId = user?.id;

    const invitesQuery = useQuery({
        queryKey:
            queryKeys.invites.received,

        queryFn: ({ signal }) =>
            invitesApi.getReceivedInvites(
                signal
            ),

        enabled:
            isRegistered &&
            Boolean(inviteId),

        staleTime: 0,

        refetchOnMount: 'always',

        refetchOnWindowFocus: true,

        refetchInterval: 5_000,

        retry: false,
    });

    const invitation =
        invitesQuery.data?.find(
            invite => invite.id === inviteId
        );

    const inviterName =
        invitation?.inviterDisplayName?.trim() ||
        invitation?.inviterUsername?.trim() ||
        'Unknown player';

    const isPending =
        invitation?.status ===
        GameInviteStatus.Pending;

    function sessionStillCurrent(): boolean {
        const current =
            useAuthStore.getState();

        return (
            Boolean(userId) &&
            current.status === 'authenticated' &&
            current.user?.id === userId
        );
    }

    async function refreshRelatedData(): Promise<void> {
        if (!sessionStillCurrent()) {
            return;
        }

        const tasks = [
            queryClient.invalidateQueries({
                queryKey:
                    queryKeys.invites.received,
            }),

            queryClient.invalidateQueries({
                queryKey:
                    queryKeys.notifications.all,
            }),

            queryClient.invalidateQueries({
                queryKey:
                    queryKeys.rooms.all,
            }),
        ];

        if (userId) {
            tasks.push(
                queryClient.invalidateQueries({
                    queryKey:
                        queryKeys.players.profile(
                            userId
                        ),
                })
            );
        }

        await Promise.all(tasks);
    }

    const respond = useMutation<
        InvitationResult,
        Error,
        InvitationResponse
    >({
        mutationFn: async (response) => {
            if (
                !isRegistered ||
                !sessionStillCurrent() ||
                !inviteId ||
                !isPending
            ) {
                throw new Error(
                    'This invitation is no longer available.'
                );
            }

            if (response === 'accept') {
                const result =
                    await invitesApi.acceptInvite(
                        inviteId
                    );

                return {
                    destination: result.gameId
                        ? `/games/${result.gameId}`
                        : `/rooms/${result.roomId}`,

                    message:
                        'Game invitation accepted.',
                };
            }

            await invitesApi.declineInvite(
                inviteId
            );

            return {
                destination: '/lobby',

                message:
                    'Game invitation declined.',
            };
        },

        retry: false,

        onSuccess: async (result) => {
            if (!sessionStillCurrent()) {
                return;
            }

            await refreshRelatedData();

            if (!sessionStillCurrent()) {
                return;
            }

            toast.success(result.message);

            navigate(result.destination, {
                replace: true,
            });
        },

        onError: async () => {
            await refreshRelatedData();
        },
    });

    const canRespond =
        Boolean(inviteId) &&
        invitesQuery.isSuccess &&
        !invitesQuery.isError &&
        isPending &&
        !respond.isPending;

    return (
        <div
            className="ink-ui ink-invitation"
            data-ink-theme="light"
        >
            <Link
                to="/lobby"
                className="ink-invitation__back"
            >
                <ArrowLeft
                    size={17}
                    aria-hidden="true"
                />

                Back to Lobby
            </Link>

            <header className="ink-invitation__banner">
                <h1 className="ink-page-title">
                    Game Invitation
                </h1>

                <span
                    className="ink-invitation__seal"
                    aria-hidden="true"
                >
                    邀約
                </span>
            </header>

            <section
                className="ink-invitation__card"
                aria-label="Game invitation details"
            >
                {invitesQuery.isPending ? (
                    <div
                        className="ink-invitation__state"
                        role="status"
                    >
                        <LoaderCircle
                            size={32}
                            className="animate-spin"
                            aria-hidden="true"
                        />

                        <p>Loading invitation...</p>
                    </div>
                ) : invitesQuery.isError ? (
                    <div
                        className="ink-invitation__state"
                        role="alert"
                    >
                        <TriangleAlert
                            size={38}
                            strokeWidth={1.4}
                            aria-hidden="true"
                        />

                        <h2>
                            Unable to load invitation
                        </h2>

                        <p>
                            {toApiError(
                                invitesQuery.error
                            ).message}
                        </p>

                        <button
                            type="button"
                            className="ink-invitation__button"
                            onClick={() => {
                                void invitesQuery.refetch();
                            }}
                        >
                            <RefreshCw
                                size={16}
                                aria-hidden="true"
                            />

                            Try again
                        </button>
                    </div>
                ) : !invitation || !isPending ? (
                    <div className="ink-invitation__state">
                        <TriangleAlert
                            size={38}
                            strokeWidth={1.4}
                            aria-hidden="true"
                        />

                        <h2>
                            Invitation unavailable
                        </h2>

                        <p>
                            This invitation may have expired,
                            been cancelled, or already
                            been answered.
                        </p>

                        <Link
                            to="/lobby"
                            className="ink-invitation__button"
                        >
                            Return to Lobby
                        </Link>
                    </div>
                ) : (
                    <div className="ink-invitation__content">
                        <div className="ink-invitation__symbol">
                            <Swords
                                size={34}
                                strokeWidth={1.4}
                                aria-hidden="true"
                            />
                        </div>

                        <h2>
                            An invitation to play
                        </h2>

                        <div className="ink-invitation__player">
                            <Avatar
                                name={inviterName}
                                src={
                                    invitation.inviterAvatarUrl ||
                                    undefined
                                }
                                size="md"
                            />

                            <div className="ink-invitation__player-info">
                                <Link
                                    to={
                                        `/players/${invitation.inviterUserId}`
                                    }
                                >
                                    {inviterName}
                                </Link>

                                <p>
                                    Invited you to a
                                    Gomoku match.
                                </p>
                            </div>
                        </div>

                        <div className="ink-invitation__divider" />

                        <p className="ink-invitation__mode">
                            Standard Gomoku · 15 × 15
                        </p>

                        {invitation.expiresAt && (
                            <p className="ink-invitation__expiry">
                                Invitation expires at{' '}
                                {formatNotificationTime(
                                    invitation.expiresAt
                                )}
                            </p>
                        )}

                        <div className="ink-invitation__actions">
                            <button
                                type="button"
                                className="
                                    ink-invitation__button
                                    ink-invitation__button--primary
                                "
                                disabled={!canRespond}
                                onClick={() => {
                                    respond.mutate('accept');
                                }}
                            >
                                {respond.isPending &&
                                    respond.variables ===
                                        'accept' ? (
                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Gamepad2
                                        size={18}
                                        aria-hidden="true"
                                    />
                                )}

                                {respond.isPending &&
                                    respond.variables ===
                                        'accept'
                                    ? 'Joining...'
                                    : 'Join Room'}
                            </button>

                            <button
                                type="button"
                                className="
                                    ink-invitation__button
                                    ink-invitation__button--danger
                                "
                                disabled={!canRespond}
                                onClick={() => {
                                    respond.mutate('decline');
                                }}
                            >
                                <X
                                    size={17}
                                    aria-hidden="true"
                                />

                                {respond.isPending &&
                                    respond.variables ===
                                        'decline'
                                    ? 'Declining...'
                                    : 'Decline'}
                            </button>
                        </div>
                    </div>
                )}

                {respond.isError && (
                    <p
                        className="ink-invitation__error"
                        role="alert"
                    >
                        {toApiError(
                            respond.error
                        ).message}
                    </p>
                )}
            </section>
        </div>
    );
}