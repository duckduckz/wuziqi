namespace CloudBoardArena.Api.Validation;

public sealed class CreateReportRequestValidator
    : AbstractValidator<CreateReportRequest>
{
    public CreateReportRequestValidator()
    {
        RuleFor(x => x.TargetType)
            .Must(value =>
                value.HasValue
                && Enum.IsDefined(value.Value))
            .WithMessage(
                "A valid report target type is required.")
            .OverridePropertyName("targetType");

        RuleFor(x => x.TargetEntityId)
            .Must(value =>
                value.HasValue
                && value.Value != Guid.Empty)
            .WithMessage(
                "A valid target entity ID is required.")
            .OverridePropertyName("targetEntityId");

        RuleFor(x => x.Reason)
            .Must(reason =>
                !string.IsNullOrWhiteSpace(reason)
                && reason.Trim().Length
                    <= Report.MaxReasonLength)
            .WithMessage(
                $"Reason must contain between 1 and "
                + $"{Report.MaxReasonLength} characters.")
            .OverridePropertyName("reason");
    }
}