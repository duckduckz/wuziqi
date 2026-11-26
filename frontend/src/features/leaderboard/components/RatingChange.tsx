import { Triangle, Minus } from 'lucide-react';

import { formatRatingChange } from '../utils/leaderboardUtils';

interface RatingChangeProps {
    change: number;
}

export function RatingChange({
    change,
}: RatingChangeProps) {
    const direction =
        change > 0
            ? 'up'
            : change < 0
                ? 'down'
                : 'flat';

    return (
        <span
            className="ink-leaderboard__rating-change"
            data-direction={direction}
            aria-label={`Rating change ${change}`}
        >
            {change === 0 ? (
                <Minus
                    size={12}
                    aria-hidden="true"
                />
            ) : (
                <Triangle
                    size={11}
                    fill="currentColor"
                    aria-hidden="true"
                />
            )}

            {formatRatingChange(change)}
        </span>
    );
}