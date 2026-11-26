namespace CloudBoardArena.Application.Settings.Abstractions;

public interface IEmailChangeSender
{
    Task SendAsync(
        string email,
        string token,
        CancellationToken ct = default);
}