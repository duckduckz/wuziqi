namespace CloudBoardArena.Api.Validation;

public sealed class PageQueryValidator
    : AbstractValidator<PageQuery>
{
    public PageQueryValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(
                1,
                PageRequest.MaxPage)
            .WithMessage(
                $"Page must be between 1 and {PageRequest.MaxPage}.");


        RuleFor(x => x.PageSize)
            .InclusiveBetween(
                1,
                PageRequest.MaxPageSize)
            .WithMessage(
                $"Page size must be between 1 and {PageRequest.MaxPageSize}.");
    }
}
