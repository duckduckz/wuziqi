namespace CloudBoardArena.Api.Validation;

public sealed class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.UserName).Cascade(CascadeMode.Stop)
                                .NotEmpty().WithMessage("username is required")
                                .Length(3, 30).WithMessage("username must contain 3 to 30 characters")
                                .Matches("^[a-zA-Z0-9_]+$").WithMessage(
                                    "Username can contain only letters, "
                                    + "numbers, and underscores.")
                                    .OverridePropertyName("userName");

        RuleFor(x => x.Email).Cascade(CascadeMode.Stop)
                            .NotEmpty().WithMessage("email is required.")
                            .EmailAddress().WithMessage("email address is invalid")
                            .MaximumLength(254).WithMessage("email cannot exceed 254 characters.")
                            .OverridePropertyName("email");

        RuleFor(x => x.Password).Cascade(CascadeMode.Stop)
                                .NotEmpty().WithMessage("passwod is required")
                                .MinimumLength(8).WithMessage("password must contain at least 8 characters.")
                                .MaximumLength(128).WithMessage("password cannot exceed 128 characters.")
                                .OverridePropertyName("password");
    }

}
