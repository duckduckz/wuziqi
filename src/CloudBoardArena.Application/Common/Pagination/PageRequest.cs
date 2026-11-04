namespace CloudBoardArena.Application.Common.Pagination;

public sealed record PageRequest
{
    public const int DefaultPage = 1;
    public const int DefaultPageSize = 20;
    public const int MaxPageSize = 100;
    public const int MaxPage = 100_000;


    public int Page { get; }

    public int PageSize { get; }

    public int Skip => (Page - 1) * PageSize;

    public int Take => PageSize;


    public PageRequest(
        int page = DefaultPage,
        int pageSize = DefaultPageSize)
    {
        if (page < 1 || page > MaxPage)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidPagination,
                $"Page must be between 1 and {MaxPage}.");
        }


        if (pageSize < 1 || pageSize > MaxPageSize)
        {
            throw AppException.BadRequest(
                ErrorCodes.InvalidPagination,
                $"Page size must be between 1 and {MaxPageSize}.");
        }


        Page = page;
        PageSize = pageSize;
    }
}
