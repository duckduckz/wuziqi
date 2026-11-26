export function formatWinRate(
    wins: number,
    gamesPlayed: number
): string {
    if (gamesPlayed <= 0) {
        return '0.0%';
    }

    return `${(
        (wins / gamesPlayed) * 100
    ).toFixed(1)}%`;
}

export function formatRatingChange(
    change: number
): string {
    if (change > 0) {
        return `+${change}`;
    }

    return String(change);
}

export function getUtcDate(): string {
    return new Date()
        .toISOString()
        .slice(0, 10);
}

export function getMonthStartUtc(): string {
    const now = new Date();

    return new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            1
        )
    ).toISOString();
}

export function getPaginationPages(
    currentPage: number,
    totalPages: number
): Array<number | 'ellipsis'> {
    if (totalPages <= 0) {
        return [];
    }

    if (totalPages <= 7) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    const pages = new Set<number>([
        1,
        totalPages,
    ]);

    for (
        let page = Math.max(2, currentPage - 2);
        page <= Math.min(totalPages - 1, currentPage + 2);
        page++
    ) {
        pages.add(page);
    }

    if (currentPage <= 3) {
        pages.add(2);
        pages.add(3);
        pages.add(4);
        pages.add(5);
    }

    if (currentPage >= totalPages - 2) {
        pages.add(totalPages - 1);
        pages.add(totalPages - 2);
        pages.add(totalPages - 3);
        pages.add(totalPages - 4);
    }

    const sorted = [...pages].sort(
        (first, second) => first - second
    );

    const result: Array<number | 'ellipsis'> = [];

    sorted.forEach((page, index) => {
        if (
            index > 0 &&
            page - sorted[index - 1] > 1
        ) {
            result.push('ellipsis');
        }

        result.push(page);
    });

    return result;
}