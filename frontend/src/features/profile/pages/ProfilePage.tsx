import { useState } from 'react';

import { Link, useParams } from 'react-router';

import { Pencil } from 'lucide-react';

import { Button, InkPageHeading } from '@/components/ui';

import type { PlayerProfile } from '@/types/api';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { toApiError } from '@/lib/api/apiError';

import { usePlayerProfile } from '../hooks/usePlayerProfile';

import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileStatistics } from '../components/ProfileStatistics';
import { RankedPerformance } from '../components/RankedPerformance';
import { RecentMatches } from '../components/RecentMatches';
import { EditProfileModal } from '../components/EditProfileModal';
import { ProfileActions } from '../components/ProfileActions';

import '../styles/ink-profile.css';

interface ProfileContentProps {
    profile: PlayerProfile;
    isOwnProfile: boolean;
    viewerUserId?: string;
    canInteract: boolean;
}

function ProfileContent({
    profile,
    isOwnProfile,
    viewerUserId,
    canInteract,
}: ProfileContentProps) {
    const [editOpen, setEditOpen] =
        useState(false);

    return (
        <div className="ink-profile">
            <InkPageHeading
                title={
                    isOwnProfile
                        ? 'Profile'
                        : 'Player Profile'
                }
            />

            <ProfileHeader
                profile={profile}
                actions={
                    isOwnProfile ? (
                        <Button
                            variant="danger"
                            className="ink-profile__primary"
                            onClick={() =>
                                setEditOpen(true)
                            }
                        >
                            <Pencil
                                size={17}
                                aria-hidden="true"
                            />

                            Edit Profile
                        </Button>
                    ) : canInteract && viewerUserId ? (
                        <ProfileActions
                            profile={profile}
                            currentUserId={viewerUserId}
                        />
                    ) : (
                        <Link
                            to="/login"
                            className="ink-profile__text-link"
                        >
                            Sign in to interact
                        </Link>
                    )
                }
            />

            <ProfileStatistics
                stats={profile.stats}
            />

            {profile.canViewRatingHistory !== false && (
                <RankedPerformance
                    userId={profile.userId}
                    rating={profile.stats.rating}
                />
            )}

            {profile.canViewMatchHistory !== false && (
                <RecentMatches
                    userId={profile.userId}
                    viewerUserId={viewerUserId}
                    createdAt={profile.createdAt}
                />
            )}

            {isOwnProfile && editOpen && (
                <EditProfileModal
                    profile={profile}
                    onClose={() => setEditOpen(false)}
                />
            )}
        </div>
    );
}

export function ProfilePage() {
    const { userId } = useParams<'userId'>();

    const {
        user,
        isRegistered,
        isChecking,
    } = useAuth();

    const targetUserId =
        userId ?? (
            isRegistered
                ? user?.id
                : undefined
        );

    const isOwnProfile = Boolean(
        isRegistered &&
        user?.id &&
        targetUserId === user.id
    );

    const profileQuery = usePlayerProfile(
        targetUserId,
        isOwnProfile
    );

    if (isChecking && !targetUserId) {
        return (
            <p role="status">
                Loading profile...
            </p>
        );
    }

    if (!targetUserId) {
        return (
            <p role="alert">
                Player profile is unavailable.
            </p>
        );
    }

    if (profileQuery.isPending) {
        return (
            <p role="status">
                Loading player profile...
            </p>
        );
    }

    if (profileQuery.isError) {
        return (
            <section className="ink-profile">
                <InkPageHeading title="Player Profile" />

                <p
                    role="alert"
                    className="ink-profile__error"
                >
                    {toApiError(
                        profileQuery.error
                    ).message}
                </p>

                <Button
                    variant="outline"
                    onClick={() =>
                        void profileQuery.refetch()
                    }
                >
                    Retry
                </Button>
            </section>
        );
    }

    return (
        <ProfileContent
            key={`${targetUserId}:${user?.id ?? 'anonymous'}`}
            profile={profileQuery.data}
            isOwnProfile={isOwnProfile}
            viewerUserId={user?.id}
            canInteract={isRegistered}
        />
    );
}