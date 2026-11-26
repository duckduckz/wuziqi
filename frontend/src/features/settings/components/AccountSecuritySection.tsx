import { useState } from 'react';

import { ChevronRight, KeyRound, Mail } from 'lucide-react';

import { SettingsSection } from './SettingsSection';
import { ChangePasswordModal } from './ChangePasswordModal';
import { ChangeEmailModal } from './ChangeEmailModal';

interface AccountSecuritySectionProps {
    email: string;
}

type AccountDialog =
    | 'password'
    | 'email'
    | null;

function maskEmail(email: string): string {
    const separator = email.lastIndexOf('@');

    if (separator <= 0) {
        return 'Email unavailable';
    }

    const name = email.slice(0, separator);
    const domain = email.slice(separator + 1);

    const visibleStart = name.slice(0, 3);

    const visibleEnd =
        name.length > 5
            ? name.slice(-2)
            : '';

    return `${visibleStart}***${visibleEnd}@${domain}`;
}

export function AccountSecuritySection({
    email,
}: AccountSecuritySectionProps) {
    const [dialog, setDialog] =
        useState<AccountDialog>(null);

    return (
        <SettingsSection
            id="account-security"
            title="Account & Security"
        >
            <div className="ink-settings__row">
                <span className="ink-settings__row-label">
                    <Mail
                        size={17}
                        aria-hidden="true"
                    />

                    Email address
                </span>

                <span className="ink-settings__row-description">
                    {maskEmail(email)}
                </span>

                <button
                    type="button"
                    className="ink-settings__text-link"
                    onClick={() =>
                        setDialog('email')
                    }
                >
                    Change email
                </button>
            </div>

            <button
                type="button"
                className="ink-settings__row ink-settings__action-row"
                onClick={() =>
                    setDialog('password')
                }
            >
                <span className="ink-settings__row-label">
                    <KeyRound
                        size={17}
                        aria-hidden="true"
                    />

                    Change password
                </span>

                <span className="ink-settings__row-description">
                    Update your account password.
                </span>

                <ChevronRight
                    size={17}
                    aria-hidden="true"
                />
            </button>

            {dialog === 'password' && (
                <ChangePasswordModal
                    onClose={() =>
                        setDialog(null)
                    }
                />
            )}

            {dialog === 'email' && (
                <ChangeEmailModal
                    currentEmail={email}
                    onClose={() =>
                        setDialog(null)
                    }
                />
            )}
        </SettingsSection>
    );
}