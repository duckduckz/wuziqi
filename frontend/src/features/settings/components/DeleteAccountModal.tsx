import { useState, type SubmitEvent } from 'react';
import { TriangleAlert } from 'lucide-react';

import { Button, Modal } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useDeleteAccount } from '../hooks/useSettings';

interface DeleteAccountModalProps {
    onClose: () => void;
}

export function DeleteAccountModal({
    onClose,
}: DeleteAccountModalProps) {
    const [currentPassword, setCurrentPassword] = useState('');

    const [confirmation, setConfirmation] = useState('');

    const mutation = useDeleteAccount();

    const canSubmit =
        currentPassword.length > 0 &&
        confirmation === 'DELETE' &&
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
            confirmation,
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
            title="Delete Account"
            description="This action cannot be undone."
            closeOnBackdrop={!mutation.isPending}
            onClose={handleClose}
        >
            <form
                className="ink-settings__form ink-settings__delete-form"
                onSubmit={handleSubmit}
            >
                <div className="ink-settings__delete-warning">
                    <TriangleAlert
                        size={30}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />

                    <h3>
                        Permanently close your account?
                    </h3>

                    <p>
                        You will lose access to your
                        CloudBoard Arena account.
                    </p>
                </div>

                <ul className="ink-settings__delete-details">
                    <li>
                        Your personal profile information
                        will be removed.
                    </li>

                    <li>
                        Your friends and blocked-player
                        relationships will be removed.
                    </li>

                    <li>
                        All account sessions will be revoked.
                    </li>

                    <li>
                        Your account will no longer appear
                        in player rankings.
                    </li>

                    <li>
                        Shared match history may be retained
                        under a replacement identity.
                        Shared messages may also be retained.
                    </li>
                </ul>

                <p className="ink-settings__notice">
                    Leave any active multiplayer room
                    and finish or cancel active games
                    before deleting your account.
                </p>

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
                    Type DELETE to confirm

                    <input
                        type="text"
                        name="confirmation"
                        className="ink-settings__input"
                        value={confirmation}
                        maxLength={6}
                        autoComplete="off"
                        spellCheck={false}
                        required
                        disabled={mutation.isPending}
                        onChange={(event) =>
                            setConfirmation(
                                event.target.value
                            )
                        }
                        placeholder="DELETE"
                    />
                </label>

                {mutation.isError && (
                    <p
                        role="alert"
                        className="ink-settings__error"
                    >
                        {toApiError(
                            mutation.error
                        ).message}
                    </p>
                )}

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
                        className="ink-settings__delete-button"
                        disabled={!canSubmit}
                        isLoading={mutation.isPending}
                    >
                        Permanently Delete Account
                    </Button>
                </div>
            </form>
        </Modal>
    );
}