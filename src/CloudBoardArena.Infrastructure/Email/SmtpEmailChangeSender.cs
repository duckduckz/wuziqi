

namespace CloudBoardArena.Infrastructure.Email;

public sealed class SmtpEmailChangeSender
    : IEmailChangeSender
{
    private readonly PasswordResetMailOptions _options;
    private readonly IHostEnvironment _environment;

    public SmtpEmailChangeSender(
        IOptions<PasswordResetMailOptions> options,
        IHostEnvironment environment)
    {
        _options = options.Value;
        _environment = environment;
    }

    public async Task SendAsync(
        string email,
        string token,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_options.Host)
            || string.IsNullOrWhiteSpace(
                _options.FromEmail))
        {
            throw new InvalidOperationException(
                "SMTP email delivery is not configured.");
        }

        if (!_environment.IsDevelopment()
            && !_options.RequireStartTls)
        {
            throw new InvalidOperationException(
                "Production SMTP must use TLS.");
        }

        var message = new MimeMessage();

        message.From.Add(
            MailboxAddress.Parse(_options.FromEmail));

        message.To.Add(
            MailboxAddress.Parse(email));

        message.Subject =
            "Confirm your CloudBoard Arena email change";

        message.Body = new TextPart("plain")
        {
            Text =
                "Copy this verification code into your " +
                "CloudBoard Arena account settings:\n\n" +
                token +
                "\n\nIf you did not request this change, " +
                "ignore this email."
        };

        using var smtp = new SmtpClient();

        var security = _options.RequireStartTls
            ? SecureSocketOptions.StartTls
            : SecureSocketOptions.None;

        await smtp.ConnectAsync(
            _options.Host,
            _options.Port,
            security,
            ct);

        if (!string.IsNullOrWhiteSpace(
                _options.Username))
        {
            await smtp.AuthenticateAsync(
                _options.Username,
                _options.Password,
                ct);
        }

        await smtp.SendAsync(message, ct);

        await smtp.DisconnectAsync(true, ct);
    }
}