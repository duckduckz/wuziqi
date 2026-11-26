import type { ReactNode } from 'react';

import { CalendarDays } from 'lucide-react';

import { Avatar } from '@/components/ui';

import {
    PresenceStatus,
    type PlayerProfile,
} from '@/types/api';

interface ProfileHeaderProps {
    profile: PlayerProfile;
    actions?: ReactNode;
}

function getPresenceLabel(
    status: PresenceStatus | undefined
): string {
    switch (status) {
        case PresenceStatus.Online:
            return 'Online';

        case PresenceStatus.InLobby:
            return 'In Lobby';

        case PresenceStatus.InRoom:
            return 'In Room';

        case PresenceStatus.Playing:
            return 'Playing';

        case PresenceStatus.Offline:
            return 'Offline';

        default:
            return 'Status unavailable';
    }
}

export function ProfileHeader({profile, actions}: ProfileHeaderProps) {
    const name =
        profile.displayName || profile.userName;

    const presence = profile.presenceStatus;

    const isOnline =
        presence === undefined
            ? undefined
            : presence !== PresenceStatus.Offline;

    return (
        <section className="ink-profile__hero">
            <Avatar
                name={name}
                src={profile.avatarUrl || null}
                size="lg"
                online={isOnline}
                className="ink-profile__avatar"
            />

            <div className="ink-profile__identity">
                <h2>{name}</h2>

                <div className="ink-profile__identity-meta">
                    <span>@{profile.userName}</span>

                    <span
                        className="ink-profile__presence"
                        data-online={isOnline}
                    >
                        {getPresenceLabel(presence)}
                    </span>
                </div>

                {profile.createdAt && (
                    <div className="ink-profile__joined">
                        <CalendarDays
                            size={16}
                            aria-hidden="true"
                        />

                        Joined{' '}

                        {new Date(
                            profile.createdAt
                        ).toLocaleDateString(
                            undefined,
                            {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                            }
                        )}
                    </div>
                )}

                {profile.bio && (
                    <p className="ink-profile__bio">
                        {profile.bio}
                    </p>
                )}
            </div>

            {actions && (
                <div className="ink-profile__actions">
                    {actions}
                </div>
            )}
        </section>
    );
}