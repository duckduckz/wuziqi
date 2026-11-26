import { useState } from 'react';

import { Button, Modal } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { usePlayerMatchHistory } from '../hooks/usePlayerMatchHistory';
import { getHistoryDateRange, type HistoryPeriod } from '../utils/getHistoryDateRange';
import { MatchHistoryTable } from './MatchHistoryTable';

interface MatchHistoryModalProps {
    userId: string;
    viewerUserId?: string;
    createdAt: string | null;
    onClose: () => void;
}

const PAGE_SIZE = 10;

export function MatchHistoryModal({
    userId,
    viewerUserId,
    createdAt,
    onClose,
}: MatchHistoryModalProps) {
    const [period, setPeriod] =
        useState<HistoryPeriod>('all');

    const [dateValue, setDateValue] = useState('');

    const [page, setPage] = useState(1);

    const range = getHistoryDateRange(
        period,
        dateValue
    );

    const historyQuery = usePlayerMatchHistory(
        userId,
        {
            page,
            pageSize: PAGE_SIZE,
            ...range,
        }
    );

    const totalPages =
        historyQuery.data?.totalPages ?? 0;

    const totalCount =
        historyQuery.data?.totalCount ?? 0;

    const currentYear = new Date().getFullYear();

    const firstYear = createdAt
        ? new Date(createdAt).getFullYear()
        : 1900;

    const years = Array.from(
        {
            length: Math.max(
                1,
                currentYear - firstYear + 1
            ),
        },
        (_, index) => currentYear - index
    );

    function changePeriod(
        nextPeriod: HistoryPeriod
    ): void {
        setPeriod(nextPeriod);
        setDateValue('');
        setPage(1);
    }

    function changeDate(value: string): void {
        setDateValue(value);
        setPage(1);
    }

    function clearFilters(): void {
        setPeriod('all');
        setDateValue('');
        setPage(1);
    }

    return (
        <Modal
            open
            size="wide"
            title="Match History"
            description="Browse completed ranked matches."
            onClose={onClose}
        >
            <div className="ink-profile__history-modal">
                <div className="ink-profile__history-filters">
                    <label>
                        Filter by

                        <select
                            className="ink-profile__select"
                            value={period}
                            onChange={(event) =>
                                changePeriod(
                                    event.target.value as HistoryPeriod
                                )
                            }
                        >
                            <option value="all">
                                All Time
                            </option>

                            <option value="day">
                                Specific Date
                            </option>

                            <option value="month">
                                Month
                            </option>

                            <option value="year">
                                Year
                            </option>
                        </select>
                    </label>

                    {period === 'day' && (
                        <label>
                            Date

                            <input
                                type="date"
                                className="ink-profile__input"
                                value={dateValue}
                                onChange={(event) =>
                                    changeDate(
                                        event.target.value
                                    )
                                }
                            />
                        </label>
                    )}

                    {period === 'month' && (
                        <label>
                            Month

                            <input
                                type="month"
                                className="ink-profile__input"
                                value={dateValue}
                                onChange={(event) =>
                                    changeDate(
                                        event.target.value
                                    )
                                }
                            />
                        </label>
                    )}

                    {period === 'year' && (
                        <label>
                            Year

                            {createdAt ? (
                                <select
                                    className="ink-profile__select"
                                    value={dateValue}
                                    onChange={(event) =>
                                        changeDate(event.target.value)
                                    }
                                >
                                    <option value="">
                                        All Years
                                    </option>

                                    {years.map((year) => (
                                        <option
                                            key={year}
                                            value={year}
                                        >
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="number"
                                    min={1900}
                                    max={currentYear}
                                    placeholder="YYYY"
                                    className="ink-profile__input"
                                    value={dateValue}
                                    onChange={(event) =>
                                        changeDate(event.target.value)
                                    }
                                />
                            )}
                        </label>
                    )}

                    <button
                        type="button"
                        className="ink-profile__text-link"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

                {historyQuery.isPending && (
                    <p role="status">
                        Loading match history...
                    </p>
                )}

                {historyQuery.isError && (
                    <div role="alert">
                        {toApiError(
                            historyQuery.error
                        ).message}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                void historyQuery.refetch()
                            }
                        >
                            Retry
                        </Button>
                    </div>
                )}

                {historyQuery.isSuccess && (
                    <>
                        <MatchHistoryTable
                            matches={
                                historyQuery.data.items
                            }
                            profileUserId={userId}
                            viewerUserId={viewerUserId}
                        />

                        <div className="ink-profile__pagination">
                            <span>
                                {totalCount} matches found
                            </span>

                            <div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={page <= 1}
                                    onClick={() =>
                                        setPage(
                                            (current) =>
                                                current - 1
                                        )
                                    }
                                >
                                    Previous
                                </Button>

                                <span>
                                    {totalPages === 0 ? 0 : page}
                                    {' / '}
                                    {totalPages}
                                </span>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={
                                        page >= totalPages
                                    }
                                    onClick={() =>
                                        setPage(
                                            (current) =>
                                                current + 1
                                        )
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}