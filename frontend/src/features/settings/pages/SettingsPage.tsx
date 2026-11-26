import { InkPageHeading } from '@/components/ui';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { SettingsNavigation } from '../components/SettingsNavigation';
import { ProfilePrivacySection } from '../components/ProfilePrivacySection';
import { AccountSecuritySection } from '../components/AccountSecuritySection';
import { BlockedPlayersSection } from '../components/BlockedPlayersSection';
import { SessionsSection } from '../components/SessionsSection';
import { DangerZoneSection } from '../components/DangerZoneSection';

import '../styles/ink-settings.css';

export function SettingsPage() {
    const {
        user,
        isRegistered,
    } = useAuth();

    if (!user || !isRegistered) {
        return null;
    }

    return (
        <div
            className="ink-ui ink-settings"
            data-ink-theme="light"
            key={user.id}
        >
            <InkPageHeading
                title="Settings"
            />

            <div className="ink-settings__layout">
                <SettingsNavigation />

                <div className="ink-settings__content">
                    <ProfilePrivacySection
                        userId={user.id}
                    />

                    <AccountSecuritySection
                        email={user.email}
                    />

                    <SessionsSection />

                    <BlockedPlayersSection />

                    <DangerZoneSection
                        userId={user.id}
                    />
                </div>
            </div>
        </div>
    );
}