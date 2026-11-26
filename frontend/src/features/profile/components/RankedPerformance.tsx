import { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { InkSectionTitle } from '@/components/ui';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import type { RatingHistoryPoint } from '@/types/api';

interface RankedPerformanceProps {
    userId: string;
    rating: number;
}

interface RatingChartProps {
    history: RatingHistoryPoint[];
    compact?: boolean;
}

export function RatingChart({
    history,
    compact = false,
}: RatingChartProps) {
    const gradientId = useId();

    if (history.length === 0) {
        return (
            <p className="ink-profile__empty">
                No ranked matches during this period.
            </p>
        );
    }

    const values = [
        history[0].oldRating,
        ...history.map((point) => point.newRating),
    ];

    const dates = [
        history[0].changedAt,
        ...history.map((point) => point.changedAt),
    ];

    const minRating =
        Math.floor(Math.min(...values) / 50) * 50 - 50;

    const maxRating =
        Math.ceil(Math.max(...values) / 50) * 50 + 50;

    const width = compact ? 360 : 760;
    const height = compact ? 140 : 170;

    const left = compact ? 38 : 48;
    const right = compact ? 12 : 28;
    const top = 12;
    const bottom = compact ? 12 : 30;

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const points = values.map((value, index) => ({
        x:
            left +
            (index / (values.length - 1)) * plotWidth,

        y:
            top +
            ((maxRating - value) /
                (maxRating - minRating)) *
                plotHeight,
    }));

    const line = points
        .map((point) => `${point.x},${point.y}`)
        .join(' ');

    const baseline = top + plotHeight;

    const area = [
        `M ${points[0].x} ${baseline}`,
        ...points.map(
            (point) => `L ${point.x} ${point.y}`
        ),
        `L ${points[points.length - 1].x} ${baseline}`,
        'Z',
    ].join(' ');

    const ticks = Array.from(
        { length: 5 },
        (_, index) =>
            Math.round(
                maxRating -
                ((maxRating - minRating) * index) / 4
            )
    );

    const dateIndices = compact
        ? []
        : Array.from(
            new Set([
                0,
                Math.floor((values.length - 1) / 3),
                Math.floor((values.length - 1) * 2 / 3),
                values.length - 1,
            ])
        );

    return (
        <svg
            className="ink-profile__chart"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Rating progression by completed ranked match"
        >
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#648e75"
                        stopOpacity="0.35"
                    />

                    <stop
                        offset="100%"
                        stopColor="#648e75"
                        stopOpacity="0.02"
                    />
                </linearGradient>
            </defs>

            {ticks.map((tick) => {
                const y =
                    top +
                    ((maxRating - tick) /
                        (maxRating - minRating)) *
                        plotHeight;

                return (
                    <g key={tick}>
                        <line
                            x1={left}
                            x2={width - right}
                            y1={y}
                            y2={y}
                            className="ink-profile__chart-grid"
                        />

                        <text
                            x={left - 9}
                            y={y + 4}
                            textAnchor="end"
                            className="ink-profile__chart-label"
                        >
                            {tick.toLocaleString()}
                        </text>
                    </g>
                );
            })}

            <path
                d={area}
                fill={`url(#${gradientId})`}
            />

            <polyline
                points={line}
                className="ink-profile__chart-line"
                fill="none"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
            />

            {points.map((point, index) => (
                <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r={3}
                    className="ink-profile__chart-point"
                >
                    <title>
                        {values[index]}
                        {' — '}
                        {new Date(
                            dates[index]
                        ).toLocaleString()}
                    </title>
                </circle>
            ))}

            {dateIndices.map((index) => (
                <text
                    key={index}
                    x={points[index].x}
                    y={height - 7}
                    textAnchor={
                        index === 0
                            ? 'start'
                            : index === values.length - 1
                                ? 'end'
                                : 'middle'
                    }
                    className="ink-profile__chart-label"
                >
                    {new Date(
                        dates[index]
                    ).toLocaleDateString(
                        undefined,
                        {
                            month: 'short',
                            day: 'numeric',
                        }
                    )}
                </text>
            ))}
        </svg>
    );
}

export function RankedPerformance({
    userId,
    rating,
}: RankedPerformanceProps) {
    const [days, setDays] = useState(30);

    const historyQuery = useQuery({
        queryKey: queryKeys.players.ratingHistory(
            userId,
            days
        ),

        queryFn: ({ signal }) =>
            playersApi.getRatingHistory(
                userId,
                {
                    from: new Date(
                        Date.now() -
                        days * 24 * 60 * 60 * 1000
                    ).toISOString(),

                    take: 100,
                },
                signal
            ),

        staleTime: 30_000,
        refetchOnMount: 'always',
    });

    const history = historyQuery.data ?? [];

    const change =
        history.length > 0
            ? history[history.length - 1].newRating -
                history[0].oldRating
            : 0;

    return (
        <section className="ink-profile__performance">
            <div className="ink-profile__section-header">
                <InkSectionTitle>
                    Ranked Performance
                </InkSectionTitle>

                <select
                    aria-label="Rating history period"
                    className="ink-profile__select"
                    value={days}
                    onChange={(event) =>
                        setDays(Number(event.target.value))
                    }
                >
                    <option value={7}>Last 7 Days</option>

                    <option value={30}>Last 30 Days</option>

                    <option value={90}>Last 90 Days</option>
                </select>
            </div>

            <div className="ink-profile__performance-layout">
                <div className="ink-profile__rating-summary">
                    <div className="ink-profile__rating-value">
                        {rating.toLocaleString()}

                        {history.length > 0 && (
                            <span
                                data-positive={change >= 0}
                                className="ink-profile__rating-change"
                            >
                                {change > 0 ? '+' : ''}

                                {change}
                            </span>
                        )}
                    </div>

                    <p>Rating (Standard)</p>
                </div>

                <div className="ink-profile__chart-container">
                    {historyQuery.isPending && (
                        <p role="status">
                            Loading rating history...
                        </p>
                    )}

                    {historyQuery.isError && (
                        <div role="alert">
                            {toApiError(
                                historyQuery.error
                            ).message}

                            <button
                                type="button"
                                className="ink-profile__text-link"
                                onClick={() =>
                                    void historyQuery.refetch()
                                }
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {historyQuery.isSuccess && (
                        <>
                            <RatingChart history={history} />

                            {history.length === 100 && (
                                <p className="ink-profile__chart-note">
                                    Showing the latest 100
                                    rating changes.
                                </p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}