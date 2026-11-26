export type HistoryPeriod =
    | 'all'
    | 'day'
    | 'month'
    | 'year';

interface HistoryDateRange {
    from?: string;
    to?: string;
}

export function getHistoryDateRange(
    period: HistoryPeriod,
    value: string
): HistoryDateRange {
    if (period === 'all' || !value) {
        return {};
    }

    const pattern =
        period === 'day'
            ? /^\d{4}-\d{2}-\d{2}$/
            : period === 'month'
                ? /^\d{4}-\d{2}$/
                : /^\d{4}$/;

    if (!pattern.test(value)) {
        return {};
    }

    const [
        year,
        month = 1,
        day = 1,
    ] = value.split('-').map(Number);

    if (
        year < 1000 ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
    ) {
        return {};
    }

    const from = new Date(
        year,
        month - 1,
        day
    );

    if (
        from.getFullYear() !== year ||
        from.getMonth() !== month - 1 ||
        from.getDate() !== day
    ) {
        return {};
    }

    const to = new Date(from);

    if (period === 'day') {
        to.setDate(to.getDate() + 1);
    }

    if (period === 'month') {
        to.setMonth(to.getMonth() + 1);
    }

    if (period === 'year') {
        to.setFullYear(to.getFullYear() + 1);
    }

    return {
        from: from.toISOString(),
        to: to.toISOString(),
    };
}