using CloudBoardArena.Application.Common.Errors;
using CloudBoardArena.Application.Common.Pagination;

namespace CloudBoardArena.Application.Tests;

public sealed class PageRequestTests
{
    [Theory]
    [InlineData(1, 20, 0)]
    [InlineData(2, 20, 20)]
    [InlineData(3, 15, 30)]
    public void ValidPage_CalculatesCorrectSkip(
        int page,
        int pageSize,
        int expectedSkip)
    {
        var request = new PageRequest(
            page,
            pageSize);

        Assert.Equal(
            expectedSkip,
            request.Skip);

        Assert.Equal(
            pageSize,
            request.Take);
    }


    [Theory]
    [InlineData(0, 20)]
    [InlineData(1, 0)]
    [InlineData(1, 101)]
    [InlineData(100001, 20)]
    public void InvalidPagination_ThrowsBadRequest(
        int page,
        int pageSize)
    {
        var exception =
            Assert.Throws<AppException>(
                () => new PageRequest(
                    page,
                    pageSize));

        Assert.Equal(
            ErrorCodes.InvalidPagination,
            exception.Code);

        Assert.Equal(
            AppStatusCodes.BadRequest,
            exception.StatusCode);
    }
}
