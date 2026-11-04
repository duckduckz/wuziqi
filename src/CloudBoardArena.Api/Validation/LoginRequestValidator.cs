namespace CloudBoardArena.Api.Validation;

public sealed class LoginRequestValidator
    : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.UserNameOrEmail)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
                .WithMessage(
                    "Username or email is required.")
            .MaximumLength(254)
                .WithMessage(
                    "Username or email is too long.")
            .OverridePropertyName("userNameOrEmail");


        RuleFor(x => x.Password)
            .NotEmpty()
                .WithMessage("Password is required.")
            .OverridePropertyName("password");
    }
}
