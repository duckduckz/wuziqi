import { useState, type SubmitEvent } from 'react';

import { Button, Modal } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useChangePassword } from '../hooks/useSettings';

interface ChangePasswordModalProps {
    onClose: () => void;
}

export function ChangePasswordModal({
    onClose,
}: ChangePasswordModalProps) {
    const [currentPassword, setCurrentPassword] =
        useState('');

    const [newPassword, setNewPassword] =
        useState('');

    const [confirmPassword, setConfirmPassword] =
        useState('');

    const mutation = useChangePassword();

    const passwordsMatch =
        newPassword === confirmPassword;

    const canSubmit =
        currentPassword.length > 0 &&
        newPassword.length >= 8 &&
        newPassword !== currentPassword &&
        passwordsMatch &&
        !mutation.isPending;

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        if (!canSubmit) {
            return;
        }

        mutation.mutate({
            currentPassword,
            newPassword,
        });
    }

    function handleClose(): void {
        if (!mutation.isPending) {
            onClose();
        }
    }

    return (
        <Modal
            open
            title="Change Password"
            description="Update your account password."
            closeOnBackdrop={!mutation.isPending}
            onClose={handleClose}
        >
            <form
                className="ink-settings__form"
                onSubmit={handleSubmit}
            >
                <label>
                    Current password

                    <input
                        type="password"
                        name="currentPassword"
                        autoComplete="current-password"
                        className="ink-settings__input"
                        value={currentPassword}
                        maxLength={256}
                        required
                        disabled={mutation.isPending}
                        onChange={(event) =>
                            setCurrentPassword(
                                event.target.value
                            )
                        }
                    />
                </label>

                <label>
                    New password

                    <input
                        type="password"
                        name="newPassword"
                        autoComplete="new-password"
                        className="ink-settings__input"
                        value={newPassword}
                        minLength={8}
                        maxLength={256}
                        required
                        disabled={mutation.isPending}
                        onChange={(event) =>
                            setNewPassword(
                                event.target.value
                            )
                        }
                    />

                    <span className="ink-settings__muted">
                        Use at least 8 characters and meet
                        the account password requirements.
                    </span>
                </label>

                <label>
                    Confirm new password

                    <input
                        type="password"
                        name="confirmPassword"
                        autoComplete="new-password"
                        className="ink-settings__input"
                        value={confirmPassword}
                        maxLength={256}
                        required
                        disabled={mutation.isPending}
                        onChange={(event) =>
                            setConfirmPassword(
                                event.target.value
                            )
                        }
                    />
                </label>

                {confirmPassword && !passwordsMatch && (
                    <p
                        role="alert"
                        className="ink-settings__error"
                    >
                        Passwords do not match.
                    </p>
                )}

                {newPassword &&
                    currentPassword === newPassword && (
                        <p
                            role="alert"
                            className="ink-settings__error"
                        >
                            Choose a different password.
                        </p>
                    )}

                {mutation.isError && (
                    <p
                        role="alert"
                        className="ink-settings__error"
                    >
                        {toApiError(mutation.error).message}
                    </p>
                )}

                <p className="ink-settings__notice">
                    Changing your password will sign you
                    out of all devices. You will need to
                    sign in again.
                </p>

                <div className="ink-settings__form-actions">
                    <Button
                        variant="outline"
                        disabled={mutation.isPending}
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="danger"
                        className="ink-settings__primary"
                        disabled={!canSubmit}
                        isLoading={mutation.isPending}
                    >
                        Change Password
                    </Button>
                </div>
            </form>
        </Modal>
    );
}