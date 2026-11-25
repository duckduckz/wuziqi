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
    const offeredBy =
        game.pendingDrawOfferedByUserId;

    const noOffer =
        offeredBy === null;

    const myOffer =
        offeredBy === viewerUserId;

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
                        border-l-4 border-ink-jade
                        bg-ink-paper-dark/60
                        p-5 text-center
                    "
                >
                    <Handshake
                        size={35}
                        className="mx-auto text-ink-jade"
                        aria-hidden="true"
                    />

                    <h3 className="mt-3 font-ink-heading text-lg font-semibold text-ink-black">
                        {noOffer
                            ? 'Offer your opponent a draw?'
                            : myOffer
                                ? 'Your draw offer is pending'
                                : 'Your opponent offered a draw'}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-ink-panel-muted">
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
                        className="text-sm text-ink-red"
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
                            onClick={() => {
                                onAction('offer');
                            }}
                        >
                            <Handshake
                                size={16}
                                aria-hidden="true"
                            />

                            Send Draw Offer
                        </Button>
                    )}

                    {myOffer && (
                        <Button
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => {
                                onAction('cancel');
                            }}
                        >
                            <Ban
                                size={16}
                                aria-hidden="true"
                            />

                            Cancel Offer
                        </Button>
                    )}

                    {opponentOffer && (
                        <>
                            <Button
                                variant="outline"
                                disabled={isSubmitting}
                                onClick={() => {
                                    onAction('decline');
                                }}
                            >
                                <X
                                    size={16}
                                    aria-hidden="true"
                                />

                                Decline
                            </Button>

                            <Button
                                disabled={isSubmitting}
                                onClick={() => {
                                    onAction('accept');
                                }}
                            >
                                <Check
                                    size={16}
                                    aria-hidden="true"
                                />

                                Accept Draw
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </Modal>
    );
}