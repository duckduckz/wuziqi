import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';

export function GuestOnlyRoute() {
    const { status } = useAuth();

    if (status === 'checking') {
        return <SessionStatusScreen />;
    }

    if (status === 'authenticated') {
        return (<Navigate to="/lobby" replace />);
    }

    return <Outlet />;
}
