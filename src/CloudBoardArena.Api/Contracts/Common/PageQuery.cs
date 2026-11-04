namespace CloudBoardArena.Api.Contracts.Common;

public sealed class PageQuery
{
    public int Page { get; set; } = PageRequest.DefaultPage;

    public int PageSize { get; set; } = PageRequest.DefaultPageSize;

    public PageRequest ToPageRequest()
    {
        return new PageRequest(Page, PageSize);
    }
}
