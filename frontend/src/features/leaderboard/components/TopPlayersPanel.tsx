import { useState } from 'react';

import { InkSectionTitle } from '@/components/ui';

import type { LeaderboardPeriod } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import { useTopPlayers } from '../hooks/useLeaderboard';

import { TopPlayersList } from './TopPlayersList';
import { TopPlayersModal } from './TopPlayersModal';

const periods: Array<{
    value: LeaderboardPeriod;
    label: string;
}> = [
    {
        value: 'week',
        label: 'This Week',
    },
    {
        value: 'month',
        label: 'This Month',
    },
    {
        value: 'year',
        label: 'This Year',
    },
];

export function TopPlayersPanel() {
    const [period, setPeriod] = useState<LeaderboardPeriod>('week');

    const [modalOpen, setModalOpen] = useState(false);

    const rankings = useTopPlayers(period, 1, 5);

    return (
        <section className="ink-leaderboard__top-players">
            <div className="ink-leaderboard__section-heading">
                <InkSectionTitle>
                    Top Players
                </InkSectionTitle>

                <span
                    className="ink-leaderboard__heading-line"
                    aria-hidden="true"
                />

                <button
                    type="button"
                    className="ink-leaderboard__text-link"
                    onClick={() =>
                        setModalOpen(true)
                    }
                >
                    View All
                </button>
            </div>

            <div
                className="ink-leaderboard__period-tabs"
                role="group"
                aria-label="Top players period"
            >
                {periods.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        className="ink-leaderboard__filter-button"
                        data-active={period === item.value}
                        aria-pressed={period === item.value}
                        onClick={() =>
                            setPeriod(item.value)
                        }
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <p className="ink-leaderboard__period-note">
                Ranked by wins · UTC
            </p>

            {rankings.isPending && (
                <p
                    role="status"
                    className="ink-leaderboard__empty"
                >
                    Loading top players...
                </p>
            )}

            {rankings.isError && (
                <div
                    role="alert"
                    className="ink-leaderboard__error"
                >
                    {toApiError(
                        rankings.error
                    ).message}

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
                <TopPlayersList
                    players={rankings.data.items}
                />
            )}

            {modalOpen && (
                <TopPlayersModal
                    key={period}
                    period={period}
                    onClose={() =>
                        setModalOpen(false)
                    }
                />
            )}
        </section>
    );
}