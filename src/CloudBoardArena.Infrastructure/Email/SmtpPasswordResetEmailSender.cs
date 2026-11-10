namespace CloudBoardArena.Infrastructure.Email;

public sealed class SmtpPasswordResetEmailSender
    : IPasswordResetEmailSender
{
    private readonly PasswordResetMailOptions _options;
    private readonly IHostEnvironment _environment;

    public SmtpPasswordResetEmailSender(
        IOptions<PasswordResetMailOptions> options,
        IHostEnvironment environment)
    {
        _options = options.Value;
        _environment = environment;
    }

    public async Task SendPasswordResetEmailAsync(
        string email,
        string token,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_options.Host)
            || string.IsNullOrWhiteSpace(_options.FromEmail))
        {
            throw new InvalidOperationException(
                "SMTP email delivery is not configured.");
        }

        // No insecure SMTP in production.
        if (!_environment.IsDevelopment()
            && !_options.RequireStartTls)
        {
            throw new InvalidOperationException(
                "Production SMTP must use TLS.");
        }

        var frontend = _options.FrontendBaseUrl.TrimEnd('/');

        if (!Uri.TryCreate(
                frontend,
                UriKind.Absolute,
                out var frontendUri)
            || (frontendUri.Scheme != Uri.UriSchemeHttps
                && !(_environment.IsDevelopment()
                    && frontendUri.IsLoopback)))
        {
            throw new InvalidOperationException(
                "Frontend reset URL must use HTTPS.");
        }

        // Never use an arbitrary URL supplied in the API request.
        var link =
            $"{frontend}/reset-password" +
            $"?email={Uri.EscapeDataString(email)}" +
            $"&token={Uri.EscapeDataString(token)}";

        var message = new MimeMessage();

        message.From.Add(
            MailboxAddress.Parse(_options.FromEmail));

        message.To.Add(MailboxAddress.Parse(email));

        message.Subject =
            "Reset your CloudBoard Arena password";

        message.Body = new TextPart("plain")
        {
            Text =
                "Use this link to reset your password:\n\n" +
                link +
                "\n\nIf you didn't request this, ignore this email."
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