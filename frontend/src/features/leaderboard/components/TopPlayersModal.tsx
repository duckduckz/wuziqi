import { useState } from 'react';

import { Modal } from '@/components/ui';

import type { LeaderboardPeriod } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import { useTopPlayers } from '../hooks/useLeaderboard';

import { formatWinRate } from '../utils/leaderboardUtils';

import { LeaderboardTable } from './LeaderboardTable';
import { LeaderboardPagination } from './LeaderboardPagination';

interface TopPlayersModalProps {
    period: LeaderboardPeriod;
    onClose: () => void;
}

const periodLabels = {
    week: 'This Week',
    month: 'This Month',
    year: 'This Year',
} as const;

const PAGE_SIZE = 10;

export function TopPlayersModal({
    period,
    onClose,
}: TopPlayersModalProps) {
    const [page, setPage] = useState(1);

    const rankings = useTopPlayers(
        period,
        page,
        PAGE_SIZE
    );

    return (
        <Modal
            open
            size="wide"
            title={`Top Players — ${periodLabels[period]}`}
            description="Ranked by wins during the selected period."
            onClose={onClose}
        >
            <div className="ink-leaderboard__period-modal">
                {rankings.isPending && (
                    <p role="status">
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
                    <>
                        <LeaderboardTable
                            players={
                                rankings.data.items.map(
                                    (player) => ({
                                        ...player,

                                        rating:
                                            player.currentRating,

                                        winRatePercent:
                                            Number.parseFloat(
                                                formatWinRate(
                                                    player.wins,
                                                    player.gamesPlayed
                                                )
                                            ),

                                        ratingChange: 0,
                                    })
                                )
                            }
                            showTrend={false}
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
            </div>
        </Modal>
    );
}