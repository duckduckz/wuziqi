import { useState, type SubmitEvent } from 'react';

import { Button, Modal } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useRequestEmailChange, useConfirmEmailChange } from '../hooks/useSettings';

interface ChangeEmailModalProps {
    currentEmail: string;
    onClose: () => void;
}

type EmailChangeStep =
    | 'request'
    | 'confirm';

export function ChangeEmailModal({
    currentEmail,
    onClose,
}: ChangeEmailModalProps) {
    const [step, setStep] = useState<EmailChangeStep>('request');

    const [currentPassword, setCurrentPassword] = useState('');

    const [newEmail, setNewEmail] = useState('');

    const [token, setToken] = useState('');

    const request = useRequestEmailChange();

    const confirm = useConfirmEmailChange();

    const isPending =
        request.isPending ||
        confirm.isPending;

    const emailChanged =
        newEmail.trim().toLowerCase() !== currentEmail.trim().toLowerCase();

    const canSubmit =
        !isPending &&
        currentPassword.length > 0 &&
        newEmail.trim().length > 0 &&
        emailChanged &&
        (
            step === 'request' ||
            token.trim().length > 0
        );

    const error =
        step === 'request'
            ? request.error
            : confirm.error;

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        if (!canSubmit) {
            return;
        }

        if (step === 'request') {
            request.mutate(
                {
                    currentPassword,
                    newEmail: newEmail.trim(),
                },
                {
                    onSuccess: () => {
                        setCurrentPassword('');
                        setStep('confirm');
                    },
                }
            );

            return;
        }

        confirm.mutate({
            currentPassword,
            newEmail: newEmail.trim(),
            token: token.trim(),
        });
    }

    function handleBack(): void {
        if (isPending) {
            return;
        }

        request.reset();
        confirm.reset();

        setToken('');
        setCurrentPassword('');
        setStep('request');
    }

    function handleClose(): void {
        if (!isPending) {
            onClose();
        }
    }

    return (
        <Modal
            open
            title={
                step === 'request'
                    ? 'Change Email'
                    : 'Verify New Email'
            }
            description={
                step === 'request'
                    ? 'Update your account email address.'
                    : 'Confirm the verification token sent to your new email.'
            }
            closeOnBackdrop={!isPending}
            onClose={handleClose}
        >
            <form
                className="ink-settings__form"
                onSubmit={handleSubmit}
            >
                <div className="ink-settings__email-steps">
                    <span
                        data-active={step === 'request'}
                    >
                        1. New email
                    </span>

                    <span
                        className="ink-settings__step-line"
                        aria-hidden="true"
                    />

                    <span
                        data-active={step === 'confirm'}
                    >
                        2. Verification
                    </span>
                </div>

                <label>
                    Current email

                    <input
                        type="email"
                        className="ink-settings__input"
                        value={currentEmail}
                        readOnly
                    />
                </label>

                <label>
                    New email

                    <input
                        type="email"
                        name="newEmail"
                        autoComplete="email"
                        className="ink-settings__input"
                        value={newEmail}
                        maxLength={256}
                        required
                        readOnly={step === 'confirm'}
                        disabled={isPending}
                        onChange={(event) =>
                            setNewEmail(
                                event.target.value
                            )
                        }
                    />
                </label>

                {step === 'confirm' && (
                    <>
                        <p
                            role="status"
                            className="ink-settings__saved"
                        >
                            Verification token sent to{' '}
                            {newEmail}.
                        </p>

                        <label>
                            Verification token

                            <textarea
                                name="token"
                                className="ink-settings__input"
                                rows={3}
                                maxLength={4096}
                                autoComplete="off"
                                spellCheck={false}
                                value={token}
                                required
                                disabled={isPending}
                                onChange={(event) =>
                                    setToken(
                                        event.target.value
                                    )
                                }
                                placeholder="Paste the token from your email"
                            />
                        </label>
                    </>
                )}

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
                        disabled={isPending}
                        onChange={(event) =>
                            setCurrentPassword(
                                event.target.value
                            )
                        }
                    />
                </label>

                {newEmail && !emailChanged && (
                    <p
                        role="alert"
                        className="ink-settings__error"
                    >
                        Choose a different email address.
                    </p>
                )}

                {error && (
                    <p
                        role="alert"
                        className="ink-settings__error"
                    >
                        {toApiError(error).message}
                    </p>
                )}

                <p className="ink-settings__notice">
                    Once your new email is verified,
                    you will need to sign in again.
                </p>

                <div className="ink-settings__form-actions">
                    <Button
                        variant="outline"
                        disabled={isPending}
                        onClick={
                            step === 'confirm'
                                ? handleBack
                                : handleClose
                        }
                    >
                        {step === 'confirm'
                            ? 'Back'
                            : 'Cancel'}
                    </Button>

                    <Button
                        type="submit"
                        variant="danger"
                        className="ink-settings__primary"
                        disabled={!canSubmit}
                        isLoading={isPending}
                    >
                        {step === 'request'
                            ? 'Send Verification'
                            : 'Confirm Email Change'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}