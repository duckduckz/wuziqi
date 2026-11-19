import { useState } from 'react';

import { Ban, MoreHorizontal, UserMinus } from 'lucide-react';

import type { Friend } from '@/types/api';

import { Button, Modal } from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useRemoveFriend } from '../hooks/useRemoveFriend';
import { useBlockUser } from '../hooks/useBlockUser';

interface FriendActionsMenuProps {
    friend: Friend;
}

type ConfirmationAction =
    | 'remove'
    | 'block'
    | null;

export function FriendActionsMenu({
    friend,
}: FriendActionsMenuProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    const [confirmation, setConfirmation] =
        useState<ConfirmationAction>(null);

    const removeFriend = useRemoveFriend();
    const { block } = useBlockUser();

    const isBusy =
        removeFriend.isPending ||
        block.isPending;

    const error =
        removeFriend.error ??
        block.error;

    function handleConfirm(): void {
        if (confirmation === 'remove') {
            removeFriend.mutate(friend.userId, {
                onSuccess: () => {
                    setConfirmation(null);
                },
            });
        }

        if (confirmation === 'block') {
            block.mutate(friend.userId, {
                onSuccess: () => {
                    setConfirmation(null);
                },
            });
        }
    }

    return (
        <>
            <div className="relative">
                <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Actions for ${friend.displayName}`}
                    aria-expanded={menuOpen}
                    onClick={() => {
                        setMenuOpen((current) => !current);
                    }}
                >
                    <MoreHorizontal size={18} />
                </Button>

                {menuOpen && (
                    <div
                        className="
                            absolute right-0 top-full z-20
                            mt-2 w-44 rounded-xl border
                            border-cyan-400/30
                            bg-[#0a1b38] p-2
                            shadow-xl shadow-black/50
                        "
                    >
                        <button
                            type="button"
                            className="
                                flex w-full items-center gap-2
                                rounded-lg px-3 py-2
                                text-left text-sm text-slate-200
                                hover:bg-white/10
                            "
                            onClick={() => {
                                setMenuOpen(false);
                                setConfirmation('remove');
                            }}
                        >
                            <UserMinus size={16} />
                            Remove Friend
                        </button>

                        <button
                            type="button"
                            className="
                                flex w-full items-center gap-2
                                rounded-lg px-3 py-2
                                text-left text-sm text-rose-300
                                hover:bg-rose-500/15
                            "
                            onClick={() => {
                                setMenuOpen(false);
                                setConfirmation('block');
                            }}
                        >
                            <Ban size={16} />
                            Block User
                        </button>
                    </div>
                )}
            </div>

            <Modal
                open={confirmation !== null}
                title={
                    confirmation === 'block'
                        ? 'Block Player'
                        : 'Remove Friend'
                }
                onClose={() => {
                    if (!isBusy) {
                        setConfirmation(null);
                    }
                }}
                closeOnBackdrop={!isBusy}
                footer={
                    <>
                        <Button
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                                setConfirmation(null);
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="danger"
                            isLoading={isBusy}
                            disabled={isBusy}
                            onClick={handleConfirm}
                        >
                            {confirmation === 'block'
                                ? 'Confirm Block'
                                : 'Remove Friend'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <p className="text-sm text-slate-200">
                        {confirmation === 'block'
                            ? `Blocking ${friend.displayName} will remove any existing friendship and cancel pending friend requests.`
                            : `Remove ${friend.displayName} from your friends list?`}
                    </p>

                    {error && (
                        <p role="alert" className="text-sm text-rose-300">
                            {toApiError(error).message}
                        </p>
                    )}
                </div>
            </Modal>
        </>
    );
}