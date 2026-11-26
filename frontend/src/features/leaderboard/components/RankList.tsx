import { useState, useEffect } from 'react';

import { InkSectionTitle } from '@/components/ui';

import type { LeaderboardScope, LeaderboardQuery } from '@/types/api';
import { toApiError } from '@/lib/api/apiError';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { LeaderboardFilters } from './LeaderboardFilters';
import { LeaderboardTable } from './LeaderboardTable';
import { LeaderboardPagination } from './LeaderboardPagination';

interface RankListProps {
    currentUserId?: string;
}

const PAGE_SIZE = 10;

export function RankList({
    currentUserId,
}: RankListProps) {
    const [scope, setScope] =
        useState<LeaderboardScope>('all');

    const [search, setSearch] =
        useState('');

    const [appliedSearch, setAppliedSearch] =
        useState('');

    const [date, setDate] =
        useState('');

    const [page, setPage] =
        useState(1);

    // delay search requests while typing.
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setAppliedSearch(search.trim());
            setPage(1);
        }, 300);

        return () => {
            window.clearTimeout(timer);
        };
    }, [search]);

    const filters: LeaderboardQuery = {
        page,
        pageSize: PAGE_SIZE,

        friendsOnly:
            scope === 'friends' &&
            Boolean(currentUserId),

        q: appliedSearch || undefined,

        date: date || undefined,
    };

    const rankings = useLeaderboard(
        filters,
        currentUserId
    );

    function changeScope(
        nextScope: LeaderboardScope
    ): void {
        setScope(nextScope);
        setPage(1);
    }

    function changeDate(
        nextDate: string
    ): void {
        setDate(nextDate);
        setPage(1);
    }

    return (
        <section className="ink-leaderboard__rank-list">
            <div className="ink-leaderboard__section-heading">
                <InkSectionTitle>
                    Rank List
                </InkSectionTitle>

                <span
                    className="ink-leaderboard__heading-line"
                    aria-hidden="true"
                />
            </div>

            <LeaderboardFilters
                scope={scope}
                search={search}
                date={date}
                canUseFriends={Boolean(currentUserId)}
                onScopeChange={changeScope}
                onSearchChange={setSearch}
                onDateChange={changeDate}
            />

            {date && (
                <p className="ink-leaderboard__date-note">
                    Standings for {date} (UTC).
                    Player names and friendships
                    reflect their current values.
                </p>
            )}

            {rankings.isPending && (
                <p
                    role="status"
                    className="ink-leaderboard__empty"
                >
                    Loading rankings...
                </p>
            )}

            {rankings.isError && (
                <div
                    role="alert"
                    className="ink-leaderboard__error"
                >
                    {toApiError(rankings.error).message}

                    <button
                        type="button"
                        className="ink-leaderboard__text-link"
                        onClick={() =>
                            void rankings.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {rankings.isSuccess && (
                <>
                    <LeaderboardTable
                        players={rankings.data.items}
                        currentUserId={currentUserId}
                    />

                    <LeaderboardPagination
                        page={page}
                        pageSize={PAGE_SIZE}
                        totalCount={
                            rankings.data.totalCount
                        }
                        totalPages={
                            rankings.data.totalPages
                        }
                        onPageChange={setPage}
                    />
                </>
            )}
        </section>
    );
}