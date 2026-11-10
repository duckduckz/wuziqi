namespace CloudBoardArena.Api.Validation;

public sealed class CreateAiGameRequestValidator
    : AbstractValidator<CreateAiGameRequest>
{
    public CreateAiGameRequestValidator()
    {
        RuleFor(x => x.Difficulty)
            .Must(value =>
                value.HasValue
                && Enum.IsDefined(
                    typeof(AiDifficulty),
                    value.Value))
            .WithMessage(
                "Difficulty must be 0, 1 or 2.");
    }
}

public sealed class PlaceAiMoveRequestValidator
    : AbstractValidator<PlaceAiMoveRequest>
{
    public PlaceAiMoveRequestValidator()
    {
        RuleFor(x => x.Row)
            .Must(value =>
                value.HasValue
                && value.Value >= 0
                && value.Value < Game.BoardSize)
            .WithMessage(
                "Row must be between 0 and 14.");

        RuleFor(x => x.Column)
            .Must(value =>
                value.HasValue
                && value.Value >= 0
                && value.Value < Game.BoardSize)
            .WithMessage(
                "Column must be between 0 and 14.");

        RuleFor(x => x.ExpectedMoveNumber)
            .Must(value =>
                value.HasValue
                && value.Value >= 0
                && value.Value <= Game.BoardCellCount)
            .WithMessage(
                "Expected move number must be between 0 and 225.");
    }
}