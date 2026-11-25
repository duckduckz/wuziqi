import { Button } from './Button';

interface InkPaginationProps {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function InkPagination({
    page,
    totalPages,
    onPageChange,
}: InkPaginationProps) {
    const canPrevious = page > 1;
    const canNext = page < totalPages;

    return (
        <nav
            aria-label="Pagination"
            className="
                flex items-center justify-end
                gap-3 text-sm
            "
        >
            <Button
                variant="outline"
                size="sm"
                disabled={!canPrevious}
                onClick={() => onPageChange(page - 1)}
            >
                Previous
            </Button>

            <span className="text-ink-panel-text">
                {page} / {Math.max(totalPages, 1)}
            </span>

            <Button
                variant="outline"
                size="sm"
                disabled={!canNext}
                onClick={() => onPageChange(page + 1)}
            >
                Next
            </Button>
        </nav>
    );
}