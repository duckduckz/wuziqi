import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';

export function ProtectedRoute() {
    const { status, isRegistered } = useAuth();
    const location = useLocation();

    if (status === 'checking') {
        return <SessionStatusScreen />;
    }

    if (isRegistered) {
        return <Outlet />;
    }

    return (
        <Navigate
            to="/login"
            replace
            state={{
                from:
                    location.pathname +
                    location.search,
            }}
        />
    );
}
