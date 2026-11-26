import {
    useState,
    type SubmitEvent,
} from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Avatar, Button, Modal } from '@/components/ui';
import type { PlayerProfile, UpdatePlayerProfileRequest } from '@/types/api';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

interface EditProfileModalProps {
    profile: PlayerProfile;
    onClose: () => void;
}

export function EditProfileModal({
    profile,
    onClose,
}: EditProfileModalProps) {
    const queryClient = useQueryClient();

    const [displayName, setDisplayName] = useState(
        profile.displayName ?? ''
    );

    const [bio, setBio] = useState(
        profile.bio ?? ''
    );

    const [avatarUrl, setAvatarUrl] = useState(
        profile.avatarUrl ?? ''
    );

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const nameChanged =
        displayName.trim() !==
        (profile.displayName ?? '');

    const bioChanged =
        bio.trim() !== (profile.bio ?? '');

    const avatarChanged =
        avatarUrl.trim() !==
        (profile.avatarUrl ?? '');

    const hasChanges =
        nameChanged || bioChanged || avatarChanged;

    const updateProfile = useMutation({
        mutationFn: (
            request: UpdatePlayerProfileRequest
        ) => playersApi.updateMe(request),

        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(
                queryKeys.players.profile(
                    profile.userId
                ),
                updatedProfile
            );

            void queryClient.invalidateQueries({
                queryKey: ['players', 'search'],
            });

            void queryClient.invalidateQueries({
                queryKey: ['players', 'online'],
            });

            onClose();
        },
    });

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        setValidationError(null);

        if (!hasChanges || updateProfile.isPending) {
            return;
        }

        if (avatarChanged && avatarUrl.trim()) {
            try {
                const url = new URL(
                    avatarUrl.trim()
                );

                if (url.protocol !== 'https:') {
                    throw new Error('Invalid protocol');
                }
            } catch {
                setValidationError(
                    'Avatar URL must be an absolute HTTPS URL.'
                );

                return;
            }
        }

        updateProfile.mutate({
            displayName: nameChanged
                ? displayName.trim()
                : null,

            bio: bioChanged
                ? bio.trim()
                : null,

            avatarUrl: avatarChanged
                ? avatarUrl.trim()
                : null,
        });
    }

    function handleClose(): void {
        if (!updateProfile.isPending) {
            onClose();
        }
    }

    return (
        <Modal
            open
            title="Edit Profile"
            description="Update your public player information."
            closeOnBackdrop={!updateProfile.isPending}
            onClose={handleClose}
        >
            <form
                className="ink-profile__edit-form"
                onSubmit={handleSubmit}
            >
                <div className="ink-profile__avatar-preview">
                    <Avatar
                        name={
                            displayName ||
                            profile.userName
                        }
                        src={
                            /^https:\/\//i.test(avatarUrl)
                                ? avatarUrl
                                : profile.avatarUrl || null
                        }
                        size="lg"
                    />
                </div>

                <label>
                    Username

                    <input
                        className="ink-profile__input"
                        value={profile.userName}
                        readOnly
                    />
                </label>

                <label>
                    Display Name

                    <input
                        className="ink-profile__input"
                        maxLength={100}
                        value={displayName}
                        onChange={(event) =>
                            setDisplayName(
                                event.target.value
                            )
                        }
                    />
                </label>

                <label>
                    Biography

                    <textarea
                        className="ink-profile__input"
                        rows={4}
                        maxLength={500}
                        value={bio}
                        onChange={(event) =>
                            setBio(event.target.value)
                        }
                        placeholder="Tell other players about yourself..."
                    />

                    <span className="ink-profile__muted">
                        {bio.length} / 500
                    </span>
                </label>

                <label>
                    Avatar URL

                    <input
                        type="text"
                        inputMode="url"
                        className="ink-profile__input"
                        maxLength={1000}
                        value={avatarUrl}
                        onChange={(event) =>
                            setAvatarUrl(
                                event.target.value
                            )
                        }
                        placeholder="https://..."
                    />
                </label>

                {validationError && (
                    <p role="alert" className="ink-profile__error">
                        {validationError}
                    </p>
                )}

                {updateProfile.isError && (
                    <p role="alert" className="ink-profile__error">
                        {toApiError(
                            updateProfile.error
                        ).message}
                    </p>
                )}

                <div className="ink-profile__form-actions">
                    <Button
                        variant="outline"
                        disabled={updateProfile.isPending}
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="danger"
                        className="ink-profile__primary"
                        disabled={!hasChanges}
                        isLoading={updateProfile.isPending}
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
}