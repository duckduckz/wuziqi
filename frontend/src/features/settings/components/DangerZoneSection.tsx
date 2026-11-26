import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui';
import type { Guid } from '@/types/api';
import { useAccountDeletionAvailability } from '../hooks/useSettings';

import { SettingsSection } from './SettingsSection';
import { DeleteAccountModal } from './DeleteAccountModal';

interface DangerZoneSectionProps {
    userId: Guid;
}

export function DangerZoneSection({
    userId,
}: DangerZoneSectionProps) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    const availability = useAccountDeletionAvailability(userId);

    const canDelete =
        availability.isSuccess &&
        availability.data.enabled;

    return (
        <SettingsSection
            id="danger-zone"
            title="Danger Zone"
        >
            <div className="ink-settings__row ink-settings__danger-row">
                <span className="ink-settings__row-label">
                    <TriangleAlert
                        size={18}
                        aria-hidden="true"
                    />

                    Delete account
                </span>

                <span className="ink-settings__row-description">
                    Permanently close your account
                    and remove personal profile information.
                    This action cannot be undone.
                </span>

                <Button
                    variant="danger"
                    size="sm"
                    className="ink-settings__delete-button"
                    disabled={!canDelete}
                    onClick={() =>
                        setDeleteOpen(true)
                    }
                >
                    Delete Account
                </Button>
            </div>

            {availability.isPending && (
                <p
                    role="status"
                    className="ink-settings__muted"
                >
                    Checking account deletion availability...
                </p>
            )}

            {availability.isSuccess && !canDelete && (
                <p className="ink-settings__muted">
                    Account deletion is currently
                    unavailable for this account.
                </p>
            )}

            {availability.isError && (
                <div
                    role="alert"
                    className="ink-settings__error"
                >
                    Unable to check account
                    deletion availability.

                    <button
                        type="button"
                        className="ink-settings__text-link"
                        onClick={() =>
                            void availability.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {deleteOpen && canDelete && (
                <DeleteAccountModal
                    onClose={() =>
                        setDeleteOpen(false)
                    }
                />
            )}
        </SettingsSection>
    );
}