export interface ProfilePrivacySettings {
    showBio: boolean;
    showJoinedDate: boolean;
    showMatchHistory: boolean;
    showRatingHistory: boolean;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export interface RequestEmailChangeRequest {
    currentPassword: string;
    newEmail: string;
}

export interface ConfirmEmailChangeRequest {
    currentPassword: string;
    newEmail: string;
    token: string;
}

export interface DeleteAccountRequest {
    currentPassword: string;
    confirmation: string;
}

export interface AccountDeletionAvailability {
    enabled: boolean;
}