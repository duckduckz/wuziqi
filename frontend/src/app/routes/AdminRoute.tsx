import { Link, Outlet } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function AdminRoute() {
    const { user } = useAuth();

    const isAdmin = user?.roles.includes('Admin') ?? false;

    if (!isAdmin) {
        return (
            <section className="mx-auto max-w-xl py-12 text-center">
                <h2 className="text-3xl font-bold text-white">
                    Access denied
                </h2>

                <p className="mt-4 text-slate-300">
                    You don't have permission to view
                    the administration area.
                </p>

                <Link
                    to="/lobby"
                    className="
                        mt-6 inline-flex min-h-11
                        items-center rounded-xl
                        bg-cyan-400 px-5
                        font-semibold text-slate-950
                    "                
                >
                    Return to Lobby
                </Link>
            </section>
        );
    }
    return <Outlet />
}