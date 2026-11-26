namespace CloudBoardArena.Api.Contracts.Authentication;

public sealed record ChangePasswordRequest(
    [property: Required]
    [property: StringLength(256)]
    string CurrentPassword,

    [property: Required]
    [property: StringLength(256, MinimumLength = 8)]
    string NewPassword);

public sealed record RequestEmailChangeRequest(
    [property: Required]
    [property: StringLength(256)]
    string CurrentPassword,

    [property: Required]
    [property: EmailAddress]
    [property: StringLength(256)]
    string NewEmail);

public sealed record ConfirmEmailChangeRequest(
    [property: Required]
    [property: StringLength(256)]
    string CurrentPassword,

    [property: Required]
    [property: EmailAddress]
    [property: StringLength(256)]
    string NewEmail,

    [property: Required]
    [property: StringLength(4096)]
    string Token);

public sealed record DeleteAccountRequest(
    [property: Required]
    [property: StringLength(256)]
    string CurrentPassword,

    [property: Required]
    [property: StringLength(6, MinimumLength = 6)]
    string Confirmation);