import { Handshake, Check, X, Ban } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { type GameDetails, type Guid } from '@/types/api';

export type DrawAction =
    | 'offer'
    | 'accept'
    | 'decline'
    | 'cancel';

interface DrawOfferDialogProps {
    open: boolean;
    game: GameDetails;
    viewerUserId: Guid;
    isSubmitting: boolean;
    error: string | null;
    onClose: () => void;
    onAction: (action: DrawAction) => void;
}

export function DrawOfferDialog({
    open,
    game,
    viewerUserId,
    isSubmitting,
    error,
    onClose,
    onAction,
}: DrawOfferDialogProps) {
    const offeredBy = game.pendingDrawOfferedByUserId;

    const noOffer = offeredBy === null;
    const myOffer = offeredBy === viewerUserId;
    const opponentOffer =
        offeredBy !== null &&
        offeredBy !== viewerUserId;

    return (
        <Modal
            open={open}
            title="Draw Offer"
            description="Both players must agree to end the match in a draw."
            onClose={onClose}
            closeOnBackdrop={!isSubmitting}
        >
            <div className="space-y-5">
                <div
                    className="
                        rounded-xl border border-cyan-400/30
                        bg-cyan-400/10 p-5 text-center
                    "
                >
                    <Handshake
                        size={38}
                        className="mx-auto text-cyan-300"
                    />

                    <h3 className="mt-3 font-bold text-white">
                        {noOffer
                            ? 'Offer your opponent a draw?'
                            : myOffer
                                ? 'Your draw offer is pending'
                                : 'Your opponent offered a draw'}
                    </h3>

                    <p className="mt-2 text-sm text-slate-300">
                        {noOffer
                            ? 'Your opponent can accept or decline.'
                            : myOffer
                                ? 'You can cancel the offer while it is pending.'
                                : 'Accepting will end the match without a winner.'}
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-rose-300"
                    >
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap justify-end gap-3">
                    <Button
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={onClose}
                    >
                        Close
                    </Button>

                    {noOffer && (
                        <Button
                            disabled={isSubmitting}
                            onClick={() => onAction('offer')}
                        >
                            <Handshake size={16} />
                            Send Draw Offer
                        </Button>
                    )}

                    {myOffer && (
                        <Button
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => onAction('cancel')}
                        >
                            <Ban size={16} />
                            Cancel Offer
                        </Button>
                    )}

                    {opponentOffer && (
                        <>
                            <Button
                                variant="outline"
                                disabled={isSubmitting}
                                onClick={() => onAction('decline')}
                            >
                                <X size={16} />
                                Decline
                            </Button>

                            <Button
                                disabled={isSubmitting}
                                onClick={() => onAction('accept')}
                            >
                                <Check size={16} />
                                Accept Draw
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </Modal>
    );
}