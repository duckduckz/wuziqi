using CloudBoardArena.Application.Common.Abstractions;
using CloudBoardArena.Application.Common.Errors;
using CloudBoardArena.Application.Notifications.Services;
using Moq;
using Xunit;

namespace CloudBoardArena.Application.Tests.Notifications;

public sealed class NotificationServiceTests
{
    private readonly Mock<INotificationRepository> _repository =
        new();

    private readonly Mock<ICurrentUser> _currentUser =
        new();

    private readonly Mock<IUnitOfWork> _unitOfWork =
        new();

    private readonly Guid _userId = Guid.NewGuid();

    private NotificationService CreateService()
    {
        _currentUser
            .SetupGet(user => user.IsAuthenticated)
            .Returns(true);

        _currentUser
            .SetupGet(user => user.UserId)
            .Returns(_userId);

        return new NotificationService(
            _repository.Object,
            _currentUser.Object,
            _unitOfWork.Object,
            TimeProvider.System);
    }

    [Fact]
    public async Task MarkRead_WhenNotificationNotFound_Throws404()
    {
        var notificationId = Guid.NewGuid();

        _repository
            .Setup(repo => repo.GetByIdAsync(
                notificationId,
                _userId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((CloudBoardArena.Domain.Notifications.Notification)null!);

        var service = CreateService();

        var exception = await Assert.ThrowsAsync<AppException>(
            () => service.MarkReadAsync(notificationId));

        Assert.Equal(404, exception.StatusCode);

        Assert.Equal(
            ErrorCodes.NotificationNotFound,
            exception.Code);

        _unitOfWork.Verify(
            work => work.SaveChangesAsync(
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task MarkAllRead_WhenNothingUnread_DoesNotSave()
    {
  
        _repository
            .Setup(repo => repo.MarkAllReadAsync(
                _userId,
                It.IsAny<DateTimeOffset>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(0);

        var service = CreateService();

        var count = await service.MarkAllReadAsync();

        Assert.Equal(0, count);

        _unitOfWork.Verify(
            work => work.SaveChangesAsync(
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task MarkAllRead_WhenThreeUnread_SavesOnce()
    {
        _repository
            .Setup(repo => repo.MarkAllReadAsync(
                _userId,
                It.IsAny<DateTimeOffset>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(3);

        _unitOfWork
            .Setup(work => work.SaveChangesAsync(
                It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var service = CreateService();

        var count = await service.MarkAllReadAsync();

        Assert.Equal(3, count);

        _unitOfWork.Verify(
            work => work.SaveChangesAsync(
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task MarkAllRead_WhenAnonymous_Throws401()
    {
        _currentUser
            .SetupGet(user => user.IsAuthenticated)
            .Returns(false);

        var service = new NotificationService(
            _repository.Object,
            _currentUser.Object,
            _unitOfWork.Object,
            TimeProvider.System);

        var exception = await Assert.ThrowsAsync<AppException>(
            () => service.MarkAllReadAsync());

        Assert.Equal(401, exception.StatusCode);

        _repository.Verify(
            repo => repo.MarkAllReadAsync(
                It.IsAny<Guid>(),
                It.IsAny<DateTimeOffset>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }
}