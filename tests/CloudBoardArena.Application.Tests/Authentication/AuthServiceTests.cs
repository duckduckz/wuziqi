namespace CloudBoardArena.Application.Tests.Authentication;

public sealed class AuthServiceTests
{
    [Fact]
    public async Task Register_WhenUsernameExists_ThrowsConflict()
    {
        // Arrange
        var identity = new Mock<IIdentityService>();
        var unitOfWork = new Mock<IUnitOfWork>();

        identity
            .Setup(service => service.FindByUserNameAsync(
                "alice",
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(new IdentityUserInfo(
                Guid.NewGuid(),
                "alice",
                "alice@example.test"));

        var auth = new AuthService(
            identity.Object,
            Mock.Of<ITokenService>(),
            Mock.Of<IRefreshTokenRepository>(),
            Mock.Of<IPlayerRepository>(),
            unitOfWork.Object,
            Mock.Of<ICurrentUser>(),
            TimeProvider.System);

        // Act
        var exception = await Assert.ThrowsAsync<AppException>(
            () => auth.RegisterAsync(
                new RegisterAuthRequest(
                    "alice",
                    "another@example.test",
                    "Password123!"),
                new AuthSessionContext(
                    "Unit Test",
                    "127.0.0.1")));

        // Assert
        Assert.Equal(409, exception.StatusCode);
        Assert.Equal(
            ErrorCodes.UsernameTaken,
            exception.Code);

        // No database transaction should begin.
        unitOfWork.Verify(
            work => work.ExecuteInTransactionAsync(
                It.IsAny<Func<CancellationToken,
                    Task<AuthSessionResult>>>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }
}