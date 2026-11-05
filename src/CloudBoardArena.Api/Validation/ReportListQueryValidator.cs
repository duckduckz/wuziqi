namespace CloudBoardArena.Api.Validation;

public sealed class ReportListQueryValidator
    : AbstractValidator<ReportListQuery>
{
    public ReportListQueryValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(
                1,
                PageRequest.MaxPage)
            .WithMessage(
                $"Page must be between 1 and "
                + $"{PageRequest.MaxPage}.")
            .OverridePropertyName("page");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(
                1,
                PageRequest.MaxPageSize)
            .WithMessage(
                $"Page size must be between 1 and "
                + $"{PageRequest.MaxPageSize}.")
            .OverridePropertyName("pageSize");

        RuleFor(x => x.Status)
            .Must(value =>
                !value.HasValue
                || Enum.IsDefined(value.Value))
            .WithMessage(
                "Report status is invalid.")
            .OverridePropertyName("status");
    }
}