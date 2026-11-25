import { useState } from 'react';

import {
    Ban,
    Mail,
    Settings,
    UserRound,
    UserRoundPlus,
    UsersRound,
} from 'lucide-react';

import { Link, useSearchParams } from 'react-router';

import { FriendRequestStatus } from '@/types/api';

import {
    Button,
    ErrorState,
    InkSectionTitle,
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


function getFriendsTab(
    value: string | null
): FriendsTab {
    switch (value) {
        case 'requests':
            return 'requests';

        case 'blocked':
            return 'blocked';

        default:
            return 'friends';
    }
}



export function FriendsPage() {
    const [searchParams, setSearchParams] =
        useSearchParams();

    const activeTab = getFriendsTab(
        searchParams.get('tab')
    );

    const [addFriendOpen, setAddFriendOpen] = useState(false);

    function setActiveTab(
        tab: FriendsTab
    ): void {
        setSearchParams(previous => {
            const next =
                new URLSearchParams(previous);

            if (tab === 'friends') {
                next.delete('tab');
            } else {
                next.set('tab', tab);
            }

            return next;
        });
    }


    const friendsQuery = useFriends();

    const receivedQuery =
        useReceivedFriendRequests();

    const sentQuery =
        useSentFriendRequests();

    const blockedQuery =
        useBlockedUsers();

    const friends = friendsQuery.data ?? [];

    const receivedRequests =
        receivedQuery.data ?? [];

    const sentRequests =
        sentQuery.data ?? [];

    const blockedUsers =
        blockedQuery.data ?? [];

    const pendingReceived = receivedRequests.filter(
        (request) =>
            request.status ===
            FriendRequestStatus.Pending
    );

    const tabs: TabItem[] = [
        {
            id: 'friends',
            label: `All Friends (${friends.length})`,
            content: friendsQuery.isPending ? (
                <p className="ink-social__muted">
                    Loading friends...
                </p>
            ) : friendsQuery.isError ? (
                <ErrorState
                    message={
                        toApiError(
                            friendsQuery.error
                        ).message
                    }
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
                <div className="ink-social__request-groups">
                    <section className="ink-social__subsection">
                        <h3>Received Requests</h3>

                        {receivedQuery.isPending ? (
                            <p className="ink-social__muted">
                                Loading received requests...
                            </p>
                        ) : receivedQuery.isError ? (
                            <ErrorState
                                message={
                                    toApiError(
                                        receivedQuery.error
                                    ).message
                                }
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

                    <section className="ink-social__subsection">
                        <h3>Sent Requests</h3>

                        {sentQuery.isPending ? (
                            <p className="ink-social__muted">
                                Loading sent requests...
                            </p>
                        ) : sentQuery.isError ? (
                            <ErrorState
                                message={
                                    toApiError(
                                        sentQuery.error
                                    ).message
                                }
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
                <p className="ink-social__muted">
                    Loading blocked users...
                </p>
            ) : blockedQuery.isError ? (
                <ErrorState
                    message={
                        toApiError(
                            blockedQuery.error
                        ).message
                    }
                    onRetry={() => {
                        void blockedQuery.refetch();
                    }}
                />
            ) : (
                <BlockedUsersPanel
                    users={blockedUsers}
                />
            ),
        },
    ];

    return (
        <div
            className="ink-ui ink-social"
            data-ink-theme="light"
        >
            {/* Page heading */}
            <header className="ink-social__header ink-page-header">
                <div className="ink-social__heading">


                    <h1 className="ink-social__title ink-page-title">
                        Friends
                    </h1>

                </div>

                <Button
                    onClick={() => {
                        setAddFriendOpen(true);
                    }}
                >
                    <UserRoundPlus
                        size={18}
                        aria-hidden="true"
                    />

                    Add Friend
                </Button>
            </header>

            {/* Main three-column layout */}
            <div className="ink-social__layout">
                {/* Left: simple social navigation */}
                <aside className="ink-social__navigation">
                    <nav
                        aria-label="Social navigation"
                        className="ink-social__nav"
                    >
                        <Link
                            to="/profile"
                            className="ink-social__nav-link"
                        >
                            <UserRound
                                size={19}
                                aria-hidden="true"
                            />

                            Profile
                        </Link>

                        <Link
                            to="/friends"
                            aria-current="page"
                            className="ink-social__nav-link"
                        >
                            <UsersRound
                                size={19}
                                aria-hidden="true"
                            />

                            Friends
                        </Link>

                        <Link
                            to="/settings"
                            className="ink-social__nav-link"
                        >
                            <Settings
                                size={19}
                                aria-hidden="true"
                            />

                            Settings
                        </Link>
                    </nav>
                </aside>

                {/* Center: continuous friend register */}
                <section
                    className="
                        ink-social__sheet
                        ink-social__sheet--main
                    "
                    aria-label="Friend management"
                >
                    <div className="ink-social__section-heading">
                        <InkSectionTitle>
                            Friends Register
                        </InkSectionTitle>
                    </div>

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
                        className="ink-social__tabs"
                    />
                </section>

                {/* Right: one continuous paper sidebar */}
                <aside
                    className="
                        ink-social__sheet
                        ink-social__sheet--aside
                    "
                    aria-label="Social summary"
                >
                    <section className="ink-social__summary-section">
                        <div className="ink-social__summary-heading">
                            <InkSectionTitle>
                                Friend Requests
                            </InkSectionTitle>

                            <button
                                type="button"
                                className="ink-social__text-action"
                                onClick={() => {
                                    setActiveTab('requests');
                                }}
                            >
                                View All
                            </button>
                        </div>

                        <p className="ink-social__summary-caption">
                            <Mail
                                size={16}
                                aria-hidden="true"
                            />

                            {pendingReceived.length} pending
                            incoming requests
                        </p>

                        {receivedQuery.isError ? (
                            <p
                                role="alert"
                                className="ink-social__error"
                            >
                                {toApiError(
                                    receivedQuery.error
                                ).message}
                            </p>
                        ) : receivedQuery.isPending ? (
                            <p className="ink-social__muted">
                                Loading requests...
                            </p>
                        ) : (
                            <FriendRequestsPanel
                                requests={
                                    pendingReceived.slice(0, 3)
                                }
                            />
                        )}
                    </section>

                    <div
                        className="ink-social__divider"
                        aria-hidden="true"
                    />

                    <section className="ink-social__summary-section">
                        <div className="ink-social__summary-heading">
                            <InkSectionTitle>
                                Blocked Players
                            </InkSectionTitle>

                            <button
                                type="button"
                                className="ink-social__text-action"
                                onClick={() => {
                                    setActiveTab('blocked');
                                }}
                            >
                                Manage
                            </button>
                        </div>

                        <p className="ink-social__summary-caption">
                            <Ban
                                size={16}
                                aria-hidden="true"
                            />

                            {blockedUsers.length} blocked
                            accounts
                        </p>

                        {blockedQuery.isError ? (
                            <p
                                role="alert"
                                className="ink-social__error"
                            >
                                {toApiError(
                                    blockedQuery.error
                                ).message}
                            </p>
                        ) : blockedQuery.isPending ? (
                            <p className="ink-social__muted">
                                Loading blocked users...
                            </p>
                        ) : (
                            <BlockedUsersPanel
                                users={
                                    blockedUsers.slice(0, 2)
                                }
                            />
                        )}
                    </section>
                </aside>
            </div>

            {/* Preserve existing Add Friend logic */}
            <AddFriendModal
                open={addFriendOpen}
                onClose={() => {
                    setAddFriendOpen(false);
                }}
            />
        </div>
    );
}