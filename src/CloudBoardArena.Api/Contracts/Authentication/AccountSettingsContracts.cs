namespace CloudBoardArena.Api.Contracts.Authentication;

public sealed record ChangePasswordRequest(
    [Required]
    [StringLength(256)]
    string CurrentPassword,

    [Required]
    [StringLength(256, MinimumLength = 8)]
    string NewPassword);

public sealed record RequestEmailChangeRequest(
    [Required]
    [StringLength(256)]
    string CurrentPassword,

    [Required]
    [EmailAddress]
    [StringLength(256)]
    string NewEmail);

public sealed record ConfirmEmailChangeRequest(
    [Required]
    [StringLength(256)]
    string CurrentPassword,

    [Required]
    [EmailAddress]
    [StringLength(256)]
    string NewEmail,

    [Required]
    [StringLength(4096)]
    string Token);

public sealed record DeleteAccountRequest(
    [Required]
    [StringLength(256)]
    string CurrentPassword,

    [Required]
    [StringLength(6, MinimumLength = 6)]
    string Confirmation);