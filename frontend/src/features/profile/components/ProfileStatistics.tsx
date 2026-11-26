import {
    Crown,
    Trophy,
    Swords,
    ChartColumn,
    Layers,
} from 'lucide-react';

import type { PlayerStatistics } from '@/types/api';

import { getRatingTier } from '../utils/getRatingTier';

interface ProfileStatisticsProps {
    stats: PlayerStatistics;
}

export function ProfileStatistics({
    stats,
}: ProfileStatisticsProps) {
    const tier = getRatingTier(
        stats.rating,
        stats.gamesPlayed
    );

    return (
        <dl className="ink-profile__statistics">
            <div className="ink-profile__stat ink-profile__rank">
                <Crown
                    size={30}
                    aria-hidden="true"
                />

                <dt>Current Rank</dt>

                <dd>{tier}</dd>
            </div>

            <div className="ink-profile__stat">
                <dt>Rating</dt>

                <dd>
                    {stats.rating.toLocaleString()}
                </dd>
            </div>

            <div className="ink-profile__stat">
                <Trophy
                    size={23}
                    aria-hidden="true"
                />

                <dt>Wins</dt>

                <dd>{stats.wins}</dd>
            </div>

            <div
                className="
                    ink-profile__stat
                    ink-profile__stat--loss
                "
            >
                <Swords
                    size={23}
                    aria-hidden="true"
                />

                <dt>Losses</dt>

                <dd>{stats.losses}</dd>
            </div>

            <div className="ink-profile__stat">
                <ChartColumn
                    size={23}
                    aria-hidden="true"
                />

                <dt>Win Rate</dt>

                <dd>
                    {stats.winRatePercent.toFixed(1)}%
                </dd>
            </div>

            <div className="ink-profile__stat">
                <Layers
                    size={23}
                    aria-hidden="true"
                />

                <dt>Total Games</dt>

                <dd>{stats.gamesPlayed}</dd>
            </div>
        </dl>
    );
}