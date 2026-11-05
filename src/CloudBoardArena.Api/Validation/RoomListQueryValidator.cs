namespace CloudBoardArena.Api.Validation;

public sealed class RoomListQueryValidator
    : AbstractValidator<RoomListQuery>
{
    public RoomListQueryValidator()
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
                $"Page size must be between 1 and "
                + $"{PageRequest.MaxPageSize}.");


        RuleFor(x => x.Status)
            .Must(value =>
                !value.HasValue
                || Enum.IsDefined(value.Value))
            .WithMessage("Room status is invalid.")
            .OverridePropertyName("status");


        RuleFor(x => x.Visibility)
            .Must(value =>
                !value.HasValue
                || Enum.IsDefined(value.Value))
            .WithMessage("Room visibility is invalid.")
            .OverridePropertyName("visibility");
    }
}
