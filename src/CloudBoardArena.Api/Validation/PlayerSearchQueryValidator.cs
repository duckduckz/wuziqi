namespace CloudBoardArena.Api.Validation;

public sealed class PlayerSearchQueryValidator
    : AbstractValidator<PlayerSearchQuery>
{
    public PlayerSearchQueryValidator()
    {
        RuleFor(x => x.Q)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
                .WithMessage("Search term is required.")
            .Must(value =>
                !string.IsNullOrWhiteSpace(value))
                .WithMessage("Search term is required.")
            .Must(value =>
                value is not null
                && value.Trim().Length >= 2)
                .WithMessage(
                    "Search term must contain at least 2 characters.")
            .MaximumLength(50)
                .WithMessage(
                    "Search term cannot exceed 50 characters.")
            .OverridePropertyName("q");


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
