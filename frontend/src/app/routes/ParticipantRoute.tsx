import {
    Navigate,
    Outlet,
} from 'react-router';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';

export function ParticipantRoute() {
    const {
        status,
        isRegistered,
        isGuest,
    } = useAuth();

    if (status === 'checking') {
        return <SessionStatusScreen />;
    }

    if (isRegistered || isGuest) {
        return <Outlet />;
    }

    return (
        <Navigate
            to="/lobby"
            replace
        />
    );
}
