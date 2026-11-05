namespace CloudBoardArena.Api.Validation;

public sealed class PlaceMoveRequestValidator
    : AbstractValidator<PlaceMoveRequest>
{
    public PlaceMoveRequestValidator()
    {
        RuleFor(x => x.Row)
            .Must(row =>
                row.HasValue
                && row.Value >= 0
                && row.Value < Game.BoardSize)
            .WithMessage(
                "Row must be between 0 and 14.")
            .OverridePropertyName("row");

        RuleFor(x => x.Column)
            .Must(column =>
                column.HasValue
                && column.Value >= 0
                && column.Value < Game.BoardSize)
            .WithMessage(
                "Column must be between 0 and 14.")
            .OverridePropertyName("column");
    }
}
