namespace CloudBoardArena.Infrastructure.Email;

public sealed class PasswordResetMailOptions
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;

    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    public string FromEmail { get; set; } = string.Empty;

    public string FrontendBaseUrl { get; set; } =
        "http://localhost:5173";

    public bool RequireStartTls { get; set; } = true;
}