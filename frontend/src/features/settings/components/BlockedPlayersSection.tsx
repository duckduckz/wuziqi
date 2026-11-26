import { useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import { Ban, Search } from 'lucide-react';

import { Avatar, Button, Modal } from '@/components/ui';

import type { BlockedUser } from '@/types/api';

import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { socialApi } from '@/features/social/api/socialApi';
import { useBlockUser } from '@/features/social/hooks/useBlockUser';

import { SettingsSection } from './SettingsSection';

export function BlockedPlayersSection() {
    const [search, setSearch] =
        useState('');

    const [selected, setSelected] =
        useState<BlockedUser | null>(null);

    const blockedUsers = useQuery({
        queryKey: queryKeys.social.blockedUsers,

        queryFn: ({ signal }) =>
            socialApi.getBlockedUsers(signal),

        staleTime: 15_000,
    });

    const { unblock } = useBlockUser();

    const normalizedSearch =
        search.trim().toLowerCase();

    const users = blockedUsers.data ?? [];

    const filteredUsers = users.filter(
        (user) =>
            user.username
                .toLowerCase()
                .includes(normalizedSearch) ||
            user.displayName
                .toLowerCase()
                .includes(normalizedSearch)
    );

    function openUnblockDialog(
        user: BlockedUser
    ): void {
        unblock.reset();

        setSelected(user);
    }

    function handleClose(): void {
        if (!unblock.isPending) {
            setSelected(null);
        }
    }

    function handleUnblock(): void {
        if (!selected || unblock.isPending) {
            return;
        }

        unblock.mutate(
            selected.userId,
            {
                onSuccess: () => {
                    setSelected(null);
                },
            }
        );
    }

    return (
        <SettingsSection
            id="blocked-players"
            title="Blocked Players"
            action={
                <label className="ink-settings__search">
                    <Search
                        size={16}
                        aria-hidden="true"
                    />

                    <input
                        type="search"
                        aria-label="Search blocked players"
                        placeholder="Search blocked players..."
                        maxLength={100}
                        value={search}
                        onChange={(event) =>
                            setSearch(
                                event.target.value
                            )
                        }
                    />
                </label>
            }
        >
            {blockedUsers.isPending && (
                <p
                    role="status"
                    className="ink-settings__empty"
                >
                    Loading blocked players...
                </p>
            )}

            {blockedUsers.isError && (
                <div
                    role="alert"
                    className="ink-settings__error"
                >
                    {toApiError(
                        blockedUsers.error
                    ).message}

                    <button
                        type="button"
                        className="ink-settings__text-link"
                        onClick={() =>
                            void blockedUsers.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {blockedUsers.isSuccess && (
                <>
                    {users.length === 0 ? (
                        <div className="ink-settings__empty">
                            <Ban
                                size={23}
                                aria-hidden="true"
                            />

                            <p>
                                You have no blocked players.
                            </p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <p className="ink-settings__empty">
                            No matching blocked players.
                        </p>
                    ) : (
                        <ul className="ink-settings__blocked-list">
                            {filteredUsers.map((user) => {
                                const name =
                                    user.displayName ||
                                    user.username;

                                return (
                                    <li
                                        key={user.userId}
                                        className="ink-settings__row ink-settings__blocked-row"
                                    >
                                        <div className="ink-settings__blocked-player">
                                            <Avatar
                                                name={name}
                                                src={
                                                    user.avatarUrl ||
                                                    null
                                                }
                                                size="sm"
                                            />

                                            <div>
                                                <strong>
                                                    {name}
                                                </strong>

                                                <small>
                                                    @{user.username}
                                                </small>
                                            </div>
                                        </div>

                                        <span className="ink-settings__row-description">
                                            Blocked on{' '}

                                            {new Date(
                                                user.blockedAt
                                            ).toLocaleDateString()}
                                        </span>

                                        <button
                                            type="button"
                                            className="ink-settings__text-link"
                                            disabled={unblock.isPending}
                                            aria-label={`Unblock ${name}`}
                                            onClick={() =>
                                                openUnblockDialog(user)
                                            }
                                        >
                                            Unblock
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {users.length > 0 && (
                        <p className="ink-settings__list-summary">
                            Showing {filteredUsers.length} of{' '}
                            {users.length} blocked players
                        </p>
                    )}
                </>
            )}

            {selected && (
                <Modal
                    open
                    title="Unblock Player"
                    description="Manage your blocked players."
                    closeOnBackdrop={!unblock.isPending}
                    onClose={handleClose}
                    footer={
                        <>
                            <Button
                                variant="outline"
                                disabled={unblock.isPending}
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="primary"
                                isLoading={unblock.isPending}
                                onClick={handleUnblock}
                            >
                                Confirm Unblock
                            </Button>
                        </>
                    }
                >
                    <div className="ink-settings__confirmation">
                        <Avatar
                            name={
                                selected.displayName ||
                                selected.username
                            }
                            src={
                                selected.avatarUrl ||
                                null
                            }
                            size="lg"
                        />

                        <h3>
                            {selected.displayName ||
                                selected.username}
                        </h3>

                        <p>
                            Are you sure you want to
                            unblock this player?
                        </p>

                        <p className="ink-settings__muted">
                            Unblocking does not automatically
                            restore a previous friendship.
                        </p>

                        {unblock.isError && (
                            <p
                                role="alert"
                                className="ink-settings__error"
                            >
                                {toApiError(
                                    unblock.error
                                ).message}
                            </p>
                        )}
                    </div>
                </Modal>
            )}
        </SettingsSection>
    );
}