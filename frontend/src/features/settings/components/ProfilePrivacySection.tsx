import { useState } from 'react';
import { Pencil } from 'lucide-react';

import { Avatar } from '@/components/ui';
import type { Guid, ProfilePrivacySettings } from '@/types/api';
import { toApiError } from '@/lib/api/apiError';
import { usePlayerProfile } from '@/features/profile/hooks/usePlayerProfile';
import { EditProfileModal } from '@/features/profile/components/EditProfileModal';

import { useProfilePrivacy, useUpdatePrivacy } from '../hooks/useSettings';

import { SettingsSection } from './SettingsSection';
import { SettingsToggle } from './SettingsToggle';

interface ProfilePrivacySectionProps {
    userId: Guid;
}

const preferences: Array<{
    key: keyof ProfilePrivacySettings;
    label: string;
    description: string;
}> = [
    {
        key: 'showBio',
        label: 'Show biography',
        description:
            'Display your biography on your public profile.',
    },
    {
        key: 'showJoinedDate',
        label: 'Show joined date',
        description:
            'Let other players see when you joined.',
    },
    {
        key: 'showMatchHistory',
        label: 'Show match history',
        description:
            'Let other players browse your completed matches.',
    },
    {
        key: 'showRatingHistory',
        label: 'Show rating history',
        description:
            'Display your rating progression to other players.',
    },
];

export function ProfilePrivacySection({
    userId,
}: ProfilePrivacySectionProps) {
    const [editOpen, setEditOpen] =
        useState(false);

    const profileQuery = usePlayerProfile(
        userId,
        true
    );

    const privacyQuery = useProfilePrivacy(
        userId
    );

    const updatePrivacy = useUpdatePrivacy(
        userId
    );

    const profile = profileQuery.data;

    const privacy = privacyQuery.data;

    function changePreference(
        key: keyof ProfilePrivacySettings,
        checked: boolean
    ): void {
        if (!privacy || updatePrivacy.isPending) {
            return;
        }

        updatePrivacy.mutate({
            ...privacy,
            [key]: checked,
        });
    }

    return (
        <SettingsSection
            id="profile-privacy"
            title="Profile & Privacy"
        >
            {profileQuery.isPending && (
                <p role="status">
                    Loading your profile...
                </p>
            )}

            {profileQuery.isError && (
                <p role="alert">
                    {toApiError(
                        profileQuery.error
                    ).message}
                </p>
            )}

            {profile && (
                <>
                    <div className="ink-settings__identity">
                        <Avatar
                            name={
                                profile.displayName ||
                                profile.userName
                            }
                            src={profile.avatarUrl || null}
                            size="lg"
                        />

                        <div className="ink-settings__identity-text">
                            <h2>
                                {profile.displayName ||
                                    profile.userName}
                            </h2>

                            <p>
                                {profile.bio ||
                                    'No biography added.'}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="ink-settings__text-link"
                            onClick={() =>
                                setEditOpen(true)
                            }
                        >
                            <Pencil
                                size={15}
                                aria-hidden="true"
                            />

                            Edit Profile
                        </button>
                    </div>

                    <dl className="ink-settings__details">
                        <div className="ink-settings__row">
                            <dt className="ink-settings__row-label">
                                Display name
                            </dt>

                            <dd>
                                {profile.displayName ||
                                    profile.userName}
                            </dd>
                        </div>

                        <div className="ink-settings__row">
                            <dt className="ink-settings__row-label">
                                Biography
                            </dt>

                            <dd>
                                {profile.bio ||
                                    'Not provided'}
                            </dd>
                        </div>
                    </dl>
                </>
            )}

            <h4 className="ink-settings__subheading">
                Profile visibility
            </h4>

            {privacyQuery.isPending && (
                <p role="status">
                    Loading privacy preferences...
                </p>
            )}

            {privacyQuery.isError && (
                <div className="ink-settings__error" role="alert">
                    {toApiError(
                        privacyQuery.error
                    ).message}

                    <button
                        type="button"
                        className="ink-settings__text-link"
                        onClick={() =>
                            void privacyQuery.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {privacy && preferences.map((preference) => (
                <SettingsToggle
                    key={preference.key}
                    label={preference.label}
                    description={preference.description}
                    checked={privacy[preference.key]}
                    disabled={updatePrivacy.isPending}
                    onChange={(checked) =>
                        changePreference(
                            preference.key,
                            checked
                        )
                    }
                />
            ))}

            {updatePrivacy.isPending && (
                <p
                    role="status"
                    className="ink-settings__muted"
                >
                    Saving preferences...
                </p>
            )}

            {updatePrivacy.isSuccess && (
                <p
                    role="status"
                    className="ink-settings__saved"
                >
                    Preferences saved.
                </p>
            )}

            {updatePrivacy.isError && (
                <p
                    role="alert"
                    className="ink-settings__error"
                >
                    {toApiError(
                        updatePrivacy.error
                    ).message}
                </p>
            )}

            {editOpen && profile && (
                <EditProfileModal
                    profile={profile}
                    onClose={() =>
                        setEditOpen(false)
                    }
                />
            )}
        </SettingsSection>
    );
}