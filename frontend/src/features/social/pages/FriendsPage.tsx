import { useState } from 'react';

import {
    Ban,
    Mail,
    Settings,
    UserRound,
    UserRoundPlus,
    UsersRound,
} from 'lucide-react';

import { Link } from 'react-router';

import { FriendRequestStatus } from '@/types/api';

import {
    Button,
    ErrorState,
    Panel,
    Tabs,
    type TabItem,
} from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { useFriends } from '../hooks/useFriends';

import {
    useReceivedFriendRequests,
    useSentFriendRequests,
    useBlockedUsers,
} from '../hooks/useFriendRequests';

import { FriendsList } from '../components/FriendsList';
import { FriendRequestsPanel } from '../components/FriendRequestsPanel';
import { SentRequestsPanel } from '../components/SentRequestsPanel';
import { BlockedUsersPanel } from '../components/BlockedUsersPanel';
import { AddFriendModal } from '../components/AddFriendModal';

type FriendsTab =
    | 'friends'
    | 'requests'
    | 'blocked';

export function FriendsPage() {
    const [activeTab, setActiveTab] =
        useState<FriendsTab>('friends');

    const [addFriendOpen, setAddFriendOpen] =
        useState(false);

    const friendsQuery = useFriends();
    const receivedQuery = useReceivedFriendRequests();
    const sentQuery = useSentFriendRequests();
    const blockedQuery = useBlockedUsers();

    const friends = friendsQuery.data ?? [];
    const receivedRequests = receivedQuery.data ?? [];
    const sentRequests = sentQuery.data ?? [];
    const blockedUsers = blockedQuery.data ?? [];

    const pendingReceived = receivedRequests.filter(
        (request) =>
            request.status === FriendRequestStatus.Pending
    );

    const tabs: TabItem[] = [
        {
            id: 'friends',
            label: `All Friends (${friends.length})`,

            content: friendsQuery.isPending ? (
                <p className="py-8 text-sm text-slate-300">
                    Loading friends...
                </p>
            ) : friendsQuery.isError ? (
                <ErrorState
                    message={toApiError(
                        friendsQuery.error
                    ).message}
                    onRetry={() => {
                        void friendsQuery.refetch();
                    }}
                />
            ) : (
                <FriendsList friends={friends} />
            ),
        },
        {
            id: 'requests',
            label: `Requests (${pendingReceived.length})`,

            content: (
                <div className="space-y-6">
                    <section className="space-y-3">
                        <h3 className="text-lg font-semibold text-white">
                            Received Requests
                        </h3>

                        {receivedQuery.isPending ? (
                            <p className="text-sm text-slate-400">
                                Loading received requests...
                            </p>
                        ) : receivedQuery.isError ? (
                            <ErrorState
                                message={toApiError(
                                    receivedQuery.error
                                ).message}
                                onRetry={() => {
                                    void receivedQuery.refetch();
                                }}
                            />
                        ) : (
                            <FriendRequestsPanel
                                requests={receivedRequests}
                            />
                        )}
                    </section>

                    <div className="border-t border-white/10" />

                    <section className="space-y-3">
                        <h3 className="text-lg font-semibold text-white">
                            Sent Requests
                        </h3>

                        {sentQuery.isPending ? (
                            <p className="text-sm text-slate-400">
                                Loading sent requests...
                            </p>
                        ) : sentQuery.isError ? (
                            <ErrorState
                                message={toApiError(
                                    sentQuery.error
                                ).message}
                                onRetry={() => {
                                    void sentQuery.refetch();
                                }}
                            />
                        ) : (
                            <SentRequestsPanel
                                requests={sentRequests}
                            />
                        )}
                    </section>
                </div>
            ),
        },
        {
            id: 'blocked',
            label: `Blocked (${blockedUsers.length})`,

            content: blockedQuery.isPending ? (
                <p className="py-8 text-sm text-slate-300">
                    Loading blocked users...
                </p>
            ) : blockedQuery.isError ? (
                <ErrorState
                    message={toApiError(
                        blockedQuery.error
                    ).message}
                    onRetry={() => {
                        void blockedQuery.refetch();
                    }}
                />
            ) : (
                <BlockedUsersPanel users={blockedUsers} />
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <header
                className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
            >
                <div className="flex items-start gap-3">
                    <UsersRound
                        size={32}
                        className="mt-1 text-cyan-300"
                    />

                    <div>
                        <h1 className="text-3xl font-bold text-white">
                            Friends
                        </h1>

                        <p className="mt-2 text-sm text-slate-300">
                            Manage your friends, requests,
                            and blocked players.
                        </p>
                    </div>
                </div>

                <Button
                    onClick={() => {
                        setAddFriendOpen(true);
                    }}
                >
                    <UserRoundPlus size={18} />
                    Add Friend
                </Button>
            </header>

            <div
                className="
                    grid items-start gap-5
                    xl:grid-cols-[180px_minmax(0,1fr)_330px]
                "
            >
                {/* Left navigation */}
                <aside className="min-w-0">
                    <Panel>
                        <nav
                            aria-label="Social navigation"
                            className="space-y-2"
                        >
                            <Link
                                to="/profile"
                                className="
                                    flex items-center gap-3
                                    rounded-xl px-3 py-3
                                    text-sm text-slate-300
                                    hover:bg-white/10
                                    hover:text-white
                                "
                            >
                                <UserRound size={19} />
                                Profile
                            </Link>

                            <Link
                                to="/friends"
                                aria-current="page"
                                className="
                                    flex items-center gap-3
                                    rounded-xl border
                                    border-cyan-400/60
                                    bg-cyan-500/20
                                    px-3 py-3
                                    text-sm font-bold text-cyan-200
                                "
                            >
                                <UsersRound size={19} />
                                Friends
                            </Link>

                            <Link
                                to="/settings"
                                className="
                                    flex items-center gap-3
                                    rounded-xl px-3 py-3
                                    text-sm text-slate-300
                                    hover:bg-white/10
                                    hover:text-white
                                "
                            >
                                <Settings size={19} />
                                Settings
                            </Link>
                        </nav>
                    </Panel>
                </aside>

                {/* Main friend management */}
                <main className="min-w-0">
                    <Panel tone="glow">
                        <Tabs
                            items={tabs}
                            value={activeTab}
                            onValueChange={(value) => {
                                if (
                                    value === 'friends' ||
                                    value === 'requests' ||
                                    value === 'blocked'
                                ) {
                                    setActiveTab(value);
                                }
                            }}
                            ariaLabel="Friend management tabs"
                        />
                    </Panel>
                </main>

                {/* Summary widgets */}
                <aside className="min-w-0 space-y-5">
                    <Panel
                        title={`Friend Requests (${pendingReceived.length})`}
                        action={
                            <button
                                type="button"
                                className="text-sm text-cyan-200 hover:underline"
                                onClick={() => {
                                    setActiveTab('requests');
                                }}
                            >
                                View All
                            </button>
                        }
                    >
                        <div className="mb-3 flex items-center gap-2 text-cyan-300">
                            <Mail size={18} />
                            <span className="text-xs">
                                Pending incoming requests
                            </span>
                        </div>

                        {receivedQuery.isError ? (
                            <p role="alert" className="text-sm text-rose-300">
                                {toApiError(receivedQuery.error).message}
                            </p>
                        ) : receivedQuery.isPending ? (
                            <p className="text-sm text-slate-400">
                                Loading requests...
                            </p>
                        ) : (
                            <FriendRequestsPanel
                                requests={pendingReceived.slice(0, 3)}
                            />
                        )}
                    </Panel>

                    <Panel
                        title={`Blocked Players (${blockedUsers.length})`}
                        action={
                            <button
                                type="button"
                                className="text-sm text-cyan-200 hover:underline"
                                onClick={() => {
                                    setActiveTab('blocked');
                                }}
                            >
                                Manage
                            </button>
                        }
                    >
                        <div className="mb-3 flex items-center gap-2 text-rose-300">
                            <Ban size={18} />
                            <span className="text-xs">
                                Blocked accounts
                            </span>
                        </div>

                        {blockedQuery.isError ? (
                            <p role="alert" className="text-sm text-rose-300">
                                {toApiError(blockedQuery.error).message}
                            </p>
                        ) : blockedQuery.isPending ? (
                            <p className="text-sm text-slate-400">
                                Loading blocked users...
                            </p>
                        ) : (
                            <BlockedUsersPanel
                                users={blockedUsers.slice(0, 2)}
                            />
                        )}
                    </Panel>
                </aside>
            </div>

            <AddFriendModal
                open={addFriendOpen}
                onClose={() => {
                    setAddFriendOpen(false);
                }}
            />
        </div>
    );
}