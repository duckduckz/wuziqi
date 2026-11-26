import { useState } from 'react';
import { Laptop, LogOut } from 'lucide-react';

import { Button, Modal } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useLogout, useLogoutAll } from '@/features/auth/hooks/useLogout';
import { SettingsSection } from './SettingsSection';

type LogoutMode =
    | 'current'
    | 'all'
    | null;

export function SessionsSection() {
    const [mode, setMode] =
        useState<LogoutMode>(null);

    const logout = useLogout();

    const logoutAll = useLogoutAll();

    const isPending =
        logout.isPending ||
        logoutAll.isPending;

    const activeMutation =
        mode === 'all'
            ? logoutAll
            : logout;

    function openDialog(
        nextMode: Exclude<LogoutMode, null>
    ): void {
        logout.reset();
        logoutAll.reset();

        setMode(nextMode);
    }

    function handleClose(): void {
        if (!isPending) {
            setMode(null);
        }
    }

    function handleLogout(): void {
        if (!mode || isPending) {
            return;
        }

        if (mode === 'all') {
            logoutAll.mutate();

            return;
        }

        logout.mutate();
    }

    return (
        <SettingsSection
            id="sessions"
            title="Sessions"
        >
            <div className="ink-settings__row">
                <span className="ink-settings__row-label">
                    <Laptop
                        size={18}
                        aria-hidden="true"
                    />

                    Current session
                </span>

                <span className="ink-settings__row-description">
                    You are signed in on this browser.
                </span>

                <span className="ink-settings__session-status">
                    <span aria-hidden="true" />

                    Active
                </span>
            </div>

            <div className="ink-settings__session-actions">
                <Button
                    variant="danger"
                    size="sm"
                    className="ink-settings__primary"
                    disabled={isPending}
                    onClick={() =>
                        openDialog('current')
                    }
                >
                    <LogOut
                        size={17}
                        aria-hidden="true"
                    />

                    Log out
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    className="ink-settings__secondary"
                    disabled={isPending}
                    onClick={() =>
                        openDialog('all')
                    }
                >
                    Log out all devices
                </Button>
            </div>

            {mode && (
                <Modal
                    open
                    title={
                        mode === 'all'
                            ? 'Log Out All Devices'
                            : 'Log Out'
                    }
                    closeOnBackdrop={!isPending}
                    onClose={handleClose}
                    footer={
                        <>
                            <Button
                                variant="outline"
                                disabled={isPending}
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="danger"
                                className="ink-settings__primary"
                                isLoading={isPending}
                                onClick={handleLogout}
                            >
                                {mode === 'all'
                                    ? 'Log Out All Devices'
                                    : 'Log Out'}
                            </Button>
                        </>
                    }
                >
                    <div className="ink-settings__confirmation">
                        <LogOut
                            size={34}
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />

                        <p>
                            {mode === 'all'
                                ? 'Sign out of all account sessions, including this browser?'
                                : 'Are you sure you want to sign out of this browser?'}
                        </p>

                        <p className="ink-settings__muted">
                            You can sign in again
                            at any time.
                        </p>

                        {activeMutation.isError && (
                            <p
                                role="alert"
                                className="ink-settings__error"
                            >
                                {toApiError(
                                    activeMutation.error
                                ).message}
                            </p>
                        )}
                    </div>
                </Modal>
            )}
        </SettingsSection>
    );
}