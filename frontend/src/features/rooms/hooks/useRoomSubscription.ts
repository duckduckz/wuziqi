import { useEffect } from 'react';

import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';

import type { Guid } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { queryKeys } from '@/lib/api/queryKeys';
import { onHubEvent } from '@/lib/realtime/hubEvents';

export function useRoomSubscription(
    roomId: Guid | undefined
) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { user } = useAuth();
    const userId = user?.id;

    useEffect(() => {
        if (!roomId) {
            return;
        }

        const refreshProfile = () => {
            if (userId) {
                void queryClient.invalidateQueries({
                    queryKey: queryKeys.players.profile(userId),
                });
            }
        };

        const unsubscribeGameStarted = onHubEvent(
            'lobby',
            'GameStarted',
            (event) => {
                if (event.roomId !== roomId) {
                    return;
                }

                navigate(`/games/${event.gameId}`, {
                    replace: true,
                });
            }
        );

        const unsubscribeRoomClosed = onHubEvent(
            'lobby',
            'RoomClosed',
            (event) => {
                if (event.roomId !== roomId) {
                    return;
                }

                refreshProfile();

                navigate('/lobby', {
                    replace: true,
                });
            }
        );

        const unsubscribePlayerLeft = onHubEvent(
            'lobby',
            'PlayerLeft',
            (event) => {
                if (
                    event.roomId !== roomId ||
                    event.userId !== userId
                ) {
                    return;
                }

                refreshProfile();

                navigate('/lobby', {
                    replace: true,
                });
            }
        );

        return () => {
            unsubscribeGameStarted();
            unsubscribeRoomClosed();
            unsubscribePlayerLeft();
        };
    }, [roomId, userId, navigate, queryClient]);
}
