namespace CloudBoardArena.Application.Common.Pagination;

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    long TotalCount)
{
    public long TotalPages =>
        TotalCount == 0
            ? 0
            : ((TotalCount - 1) / PageSize) + 1;
}
