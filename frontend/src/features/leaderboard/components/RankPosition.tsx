interface RankPositionProps {
    position: number;
}

const medals: Record<number, string> = {
    1: '/assets/rankings/compact/gold-medal.webp',
    2: '/assets/rankings/compact/silver-medal.webp',
    3: '/assets/rankings/compact/bronze-medal.webp',
};

export function RankPosition({
    position,
}: RankPositionProps) {
    const medal = medals[position];

    return (
        <span
            className="ink-leaderboard__position"
            data-position={position}
            aria-label={`Rank ${position}`}
        >
            {medal && (
                <img
                    src={medal}
                    alt=""
                    className="ink-leaderboard__medal"
                    aria-hidden="true"
                />
            )}

            <span className="ink-leaderboard__position-number">
                {position}
            </span>
        </span>
    );
}