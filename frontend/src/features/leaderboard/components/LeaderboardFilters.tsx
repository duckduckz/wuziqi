import {
    CalendarDays,
    Search,
    UsersRound,
    UserRound,
    X,
} from 'lucide-react';

import type { LeaderboardScope } from '@/types/api';
import { getUtcDate } from '../utils/leaderboardUtils';

interface LeaderboardFiltersProps {
    scope: LeaderboardScope;
    search: string;
    date: string;
    canUseFriends: boolean;

    onScopeChange: (
        scope: LeaderboardScope
    ) => void;

    onSearchChange: (
        search: string
    ) => void;

    onDateChange: (
        date: string
    ) => void;
}

export function LeaderboardFilters({
    scope,
    search,
    date,
    canUseFriends,
    onScopeChange,
    onSearchChange,
    onDateChange,
}: LeaderboardFiltersProps) {
    return (
        <div className="ink-leaderboard__filters">
            <div
                className="ink-leaderboard__scope"
                role="group"
                aria-label="Ranking scope"
            >
                <button
                    type="button"
                    className="ink-leaderboard__filter-button"
                    data-active={scope === 'all'}
                    aria-pressed={scope === 'all'}
                    onClick={() =>
                        onScopeChange('all')
                    }
                >
                    <UsersRound
                        size={18}
                        aria-hidden="true"
                    />

                    All Players
                </button>

                <button
                    type="button"
                    className="ink-leaderboard__filter-button"
                    data-active={scope === 'friends'}
                    aria-pressed={scope === 'friends'}
                    disabled={!canUseFriends}
                    title={
                        canUseFriends
                            ? undefined
                            : 'Sign in to view friends'
                    }
                    onClick={() =>
                        onScopeChange('friends')
                    }
                >
                    <UserRound
                        size={18}
                        aria-hidden="true"
                    />

                    Friends
                </button>
            </div>

            <label className="ink-leaderboard__search">
                <Search
                    size={17}
                    aria-hidden="true"
                />

                <input
                    type="search"
                    aria-label="Search ranked players"
                    placeholder="Search player by name..."
                    maxLength={100}
                    value={search}
                    onChange={(event) =>
                        onSearchChange(
                            event.target.value
                        )
                    }
                />
            </label>

            <div className="ink-leaderboard__date-filter">
                <label
                    className="ink-leaderboard__date"
                    title="Historical ranking date in UTC"
                >
                    <CalendarDays
                        size={17}
                        aria-hidden="true"
                    />

                    {!date && (
                        <span>Ranking Date</span>
                    )}

                    <input
                        type="date"
                        aria-label="Ranking date"
                        max={getUtcDate()}
                        value={date}
                        onChange={(event) =>
                            onDateChange(
                                event.target.value
                            )
                        }
                    />
                </label>

                {date && (
                    <button
                        type="button"
                        className="ink-leaderboard__clear-date"
                        aria-label="Clear ranking date"
                        onClick={() =>
                            onDateChange('')
                        }
                    >
                        <X size={15} />
                    </button>
                )}
            </div>
        </div>
    );
}