import { useState } from 'react';

import { Ban } from 'lucide-react';

import type { BlockedUser } from '@/types/api';

import { Avatar, Button, Modal} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useBlockUser } from '../hooks/useBlockUser';

interface BlockedUsersPanelProps {
    users: BlockedUser[];
}

export function BlockedUsersPanel({
    users,
}: BlockedUsersPanelProps) {
    const [selected, setSelected] =
        useState<BlockedUser | null>(null);

    const { unblock } = useBlockUser();

    function handleUnblock(): void {
        if (!selected || unblock.isPending) {
            return;
        }

        unblock.mutate(selected.userId, {
            onSuccess: () => {
                setSelected(null);
            },
        });
    }

    return (
        <div className="space-y-3">
            {users.length === 0 ? (
                <p className="py-5 text-sm text-slate-400">
                    You have not blocked any players.
                </p>
            ) : (
                <ul className="divide-y divide-white/10">
                    {users.map((user) => (
                        <li
                            key={user.userId}
                            className="
                                flex flex-wrap items-center
                                gap-3 py-3
                            "
                        >
                            <Avatar
                                name={user.displayName}
                                src={user.avatarUrl}
                                size="sm"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-white">
                                    {user.displayName}
                                </p>

                                <p className="flex items-center gap-1 text-xs text-slate-400">
                                    <Ban
                                        size={12}
                                        className="text-rose-300"
                                    />

                                    Blocked on{' '}
                                    {new Date(
                                        user.blockedAt
                                    ).toLocaleDateString()}
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={unblock.isPending}
                                onClick={() => {
                                    setSelected(user);
                                }}
                            >
                                Unblock
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            <Modal
                open={selected !== null}
                title="Unblock Player"
                onClose={() => {
                    if (!unblock.isPending) {
                        setSelected(null);
                    }
                }}
                closeOnBackdrop={!unblock.isPending}
                footer={
                    <>
                        <Button
                            variant="outline"
                            disabled={unblock.isPending}
                            onClick={() => {
                                setSelected(null);
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            isLoading={unblock.isPending}
                            disabled={unblock.isPending}
                            onClick={handleUnblock}
                        >
                            Confirm Unblock
                        </Button>
                    </>
                }
            >
                <div className="space-y-3">
                    <p className="text-sm text-slate-200">
                        Unblock {selected?.displayName}?
                        They will no longer appear in your
                        blocked-user list.
                    </p>

                    <p className="text-xs text-slate-400">
                        Unblocking does not automatically
                        restore a previous friendship.
                    </p>

                    {unblock.isError && (
                        <p
                            role="alert"
                            className="text-sm text-rose-300"
                        >
                            {toApiError(unblock.error).message}
                        </p>
                    )}
                </div>
            </Modal>
        </div>
    );
}