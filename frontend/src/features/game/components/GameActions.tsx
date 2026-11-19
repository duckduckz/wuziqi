import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flag, Handshake } from 'lucide-react';

import { Button, Modal } from '@/components/ui';
import { GameStatus, type GameDetails, type Guid } from '@/types/api';
import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

type GameAction =
    | 'resign'
    | 'offer'
    | 'accept'
    | 'decline'
    | 'cancel';

interface GameActionsProps {
    game: GameDetails;
    viewerUserId?: Guid;
}

export function GameActions({
    game,
    viewerUserId,
}: GameActionsProps) {
    const queryClient = useQueryClient();

    const [confirmResign, setConfirmResign] = useState(false);

    const isPlayer =
        viewerUserId === game.blackPlayerId ||
        viewerUserId === game.whitePlayerId;

    const isActive = game.status === GameStatus.Active;

    const pendingOfferBy =
        game.pendingDrawOfferedByUserId;

    const hasPendingOffer = pendingOfferBy !== null;

    const myOffer =
        hasPendingOffer &&
        pendingOfferBy === viewerUserId;

    const opponentOffer =
        hasPendingOffer &&
        pendingOfferBy !== viewerUserId;

    const actionMutation = useMutation({
        mutationFn: (action: GameAction) => {
            switch (action) {
                case 'resign':
                    return gamesApi.resign(game.gameId);

                case 'offer':
                    return gamesApi.offerDraw(game.gameId);

                case 'accept':
                    return gamesApi.acceptDraw(game.gameId);

                case 'decline':
                    return gamesApi.declineDraw(game.gameId);

                case 'cancel':
                    return gamesApi.cancelDraw(game.gameId);
            }
        },

        onSuccess: async (updatedGame) => {
            queryClient.setQueryData(
                queryKeys.games.detail(game.gameId),
                updatedGame
            );

            await queryClient.invalidateQueries({
                queryKey: queryKeys.games.detail(game.gameId),
            });
        },

        onError: (reason: unknown) => {
            console.warn(
                'Game action failed:',
                toApiError(reason).message
            );
        },
    });

    if (!isPlayer || !isActive) {
        return null;
    }

    return (
        <div className="space-y-3">
            {hasPendingOffer && (
                <p className="text-center text-xs text-amber-200">
                    {myOffer
                        ? 'Waiting for your opponent to respond to your draw offer.'
                        : 'Your opponent offered a draw.'}
                </p>
            )}

            {actionMutation.isError && (
                <p
                    role="alert"
                    className="text-xs text-rose-300"
                >
                    {toApiError(actionMutation.error).message}
                </p>
            )}

            <div className="flex flex-wrap gap-2">
                <Button
                    variant="danger"
                    size="sm"
                    disabled={actionMutation.isPending}
                    onClick={() => {
                        setConfirmResign(true);
                    }}
                >
                    <Flag size={16} />
                    Resign
                </Button>

                {!hasPendingOffer && (
                    <Button
                        variant="outline"
                        size="sm"
                        isLoading={
                            actionMutation.isPending &&
                            actionMutation.variables === 'offer'
                        }
                        disabled={actionMutation.isPending}
                        onClick={() => {
                            actionMutation.mutate('offer');
                        }}
                    >
                        <Handshake size={16} />
                        Offer Draw
                    </Button>
                )}

                {myOffer && (
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={actionMutation.isPending}
                        onClick={() => {
                            actionMutation.mutate('cancel');
                        }}
                    >
                        Cancel Offer
                    </Button>
                )}

                {opponentOffer && (
                    <>
                        <Button
                            size="sm"
                            disabled={actionMutation.isPending}
                            onClick={() => {
                                actionMutation.mutate('accept');
                            }}
                        >
                            Accept Draw
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={actionMutation.isPending}
                            onClick={() => {
                                actionMutation.mutate('decline');
                            }}
                        >
                            Decline Draw
                        </Button>
                    </>
                )}
            </div>

            <Modal
                open={confirmResign}
                title="Resign from this game?"
                description="Resigning ends the match and awards the victory to your opponent."
                onClose={() => {
                    if (!actionMutation.isPending) {
                        setConfirmResign(false);
                    }
                }}
            >
                <div className="space-y-4">
                    <p className="text-sm text-slate-300">
                        This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            disabled={actionMutation.isPending}
                            onClick={() => {
                                setConfirmResign(false);
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="danger"
                            isLoading={actionMutation.isPending}
                            onClick={() => {
                                actionMutation.mutate('resign', {
                                    onSuccess: () => {
                                        setConfirmResign(false);
                                    },
                                });
                            }}
                        >
                            Confirm Resign
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}