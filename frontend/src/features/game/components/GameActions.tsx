import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flag, Handshake } from 'lucide-react';

import { Button } from '@/components/ui';
import { GameStatus, type GameDetails, type Guid } from '@/types/api';
import { gamesApi } from '@/lib/api/gameApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { ResignConfirmDialog } from './ResignConfirmDialog';
import { DrawOfferDialog, type DrawAction } from './DrawOfferDialog';


type GameAction =
    | 'resign'
    | DrawAction;

interface GameActionsProps {
    game: GameDetails;
    viewerUserId?: Guid;
}

export function GameActions({
    game,
    viewerUserId,
}: GameActionsProps) {
    const queryClient = useQueryClient();

    const [resignOpen, setResignOpen] =
        useState(false);

    const [drawOpen, setDrawOpen] =
        useState(false);

    const isPlayer =
        viewerUserId === game.blackPlayerId ||
        viewerUserId === game.whitePlayerId;

    const isActive =
        game.status === GameStatus.Active;

    const offeredBy =
        game.pendingDrawOfferedByUserId;

    const hasPendingOffer =
        offeredBy !== null;

    const myOffer =
        hasPendingOffer &&
        offeredBy === viewerUserId;

    const opponentOffer =
        hasPendingOffer &&
        offeredBy !== viewerUserId;

    /*all five original game actions.*/
    const actionMutation = useMutation({
        mutationFn: (action: GameAction) => {
            switch (action) {
                case 'resign':
                    return gamesApi.resign(
                        game.gameId
                    );

                case 'offer':
                    return gamesApi.offerDraw(
                        game.gameId
                    );

                case 'accept':
                    return gamesApi.acceptDraw(
                        game.gameId
                    );

                case 'decline':
                    return gamesApi.declineDraw(
                        game.gameId
                    );

                case 'cancel':
                    return gamesApi.cancelDraw(
                        game.gameId
                    );
            }
        },

        onSuccess: async (updatedGame) => {
            queryClient.setQueryData(
                queryKeys.games.detail(
                    game.gameId
                ),
                updatedGame
            );

            setResignOpen(false);
            setDrawOpen(false);

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.games.detail(
                        game.gameId
                    ),
                }),

                queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.detail(
                        game.roomId
                    ),
                }),

                queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.all,
                }),

                queryClient.invalidateQueries({
                    queryKey: queryKeys.leaderboard.all,
                }),
            ]);
        },
    });

    if (!isPlayer || !isActive || !viewerUserId) {
        return null;
    }

    const error = actionMutation.isError
        ? toApiError(
            actionMutation.error
        ).message
        : null;

    function performAction(
        action: GameAction
    ): void {
        if (actionMutation.isPending) {
            return;
        }

        actionMutation.mutate(action);
    }

    return (
        <div className="ink-game__actions">
            {hasPendingOffer && (
                <p
                    role="status"
                    className="ink-game__action-notice"
                >
                    {myOffer
                        ? 'Your draw offer is waiting for a response.'
                        : 'Your opponent has offered a draw.'}
                </p>
            )}

            {error && !resignOpen && !drawOpen && (
                <p
                    role="alert"
                    className="ink-game__error"
                >
                    {error}
                </p>
            )}

            <div className="ink-game__action-buttons">
                <Button
                    variant="danger"
                    size="sm"
                    className="ink-game__resign-button"
                    disabled={actionMutation.isPending}
                    onClick={() => {
                        actionMutation.reset();
                        setResignOpen(true);
                    }}
                >
                    <Flag
                        size={16}
                        aria-hidden="true"
                    />

                    Resign
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    className="ink-game__draw-button"
                    disabled={actionMutation.isPending}
                    onClick={() => {
                        actionMutation.reset();
                        setDrawOpen(true);
                    }}
                >
                    <Handshake
                        size={16}
                        aria-hidden="true"
                    />

                    {opponentOffer
                        ? 'Respond to Draw'
                        : myOffer
                            ? 'Manage Draw Offer'
                            : 'Offer Draw'}
                </Button>
            </div>

            <ResignConfirmDialog
                open={resignOpen}
                isSubmitting={
                    actionMutation.isPending
                }
                error={
                    resignOpen
                        ? error
                        : null
                }
                onClose={() => {
                    if (!actionMutation.isPending) {
                        setResignOpen(false);
                    }
                }}
                onConfirm={() => {
                    performAction('resign');
                }}
            />

            <DrawOfferDialog
                open={drawOpen}
                game={game}
                viewerUserId={viewerUserId}
                isSubmitting={
                    actionMutation.isPending
                }
                error={
                    drawOpen
                        ? error
                        : null
                }
                onClose={() => {
                    if (!actionMutation.isPending) {
                        setDrawOpen(false);
                    }
                }}
                onAction={performAction}
            />
        </div>
    );
}