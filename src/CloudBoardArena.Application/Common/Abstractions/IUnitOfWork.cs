namespace CloudBoardArena.Application.Common.Abstractions;

public interface IUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);

    Task ExecuteInTransactionAsync(
        Func<CancellationToken, Task> action,
        CancellationToken cancellationToken = default
    );

    Task<T> ExecuteInTransactionAsunc<T>(
        Func<CancellationToken, Task<T>> action,
        CancellationToken cancellationToken = default
    );
}
