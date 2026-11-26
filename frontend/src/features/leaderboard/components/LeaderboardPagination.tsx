import { getPaginationPages } from '../utils/leaderboardUtils';

interface LeaderboardPaginationProps {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function LeaderboardPagination({
    page,
    pageSize,
    totalCount,
    totalPages,
    onPageChange,
}: LeaderboardPaginationProps) {
    const pages = getPaginationPages(
        page,
        totalPages
    );

    const first = totalCount === 0
        ? 0
        : Math.min(
            (page - 1) * pageSize + 1,
            totalCount
        );

    const last = Math.min(
        page * pageSize,
        totalCount
    );

    return (
        <div className="ink-leaderboard__pagination">
            <span>
                Showing {first}–{last} of{' '}
                {totalCount.toLocaleString()} players
            </span>

            <nav
                className="ink-leaderboard__page-buttons"
                aria-label="Leaderboard pagination"
            >
                <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() =>
                        onPageChange(page - 1)
                    }
                >
                    Previous
                </button>

                {pages.map((item, index) =>
                    item === 'ellipsis' ? (
                        <span key={`ellipsis-${index}`}>
                            …
                        </span>
                    ) : (
                        <button
                            type="button"
                            key={item}
                            data-active={item === page}
                            aria-current={
                                item === page
                                    ? 'page'
                                    : undefined
                            }
                            aria-label={`Page ${item}`}
                            onClick={() =>
                                onPageChange(item)
                            }
                        >
                            {item}
                        </button>
                    )
                )}

                <button
                    type="button"
                    disabled={
                        totalPages === 0 ||
                        page >= totalPages
                    }
                    onClick={() =>
                        onPageChange(page + 1)
                    }
                >
                    Next
                </button>
            </nav>
        </div>
    );
}