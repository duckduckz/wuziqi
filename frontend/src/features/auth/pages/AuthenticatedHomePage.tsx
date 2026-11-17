import { Link } from 'react-router';
import { PageBackground } from '@/components/layout/PageBackground';
import { Button, Panel } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { useAuth } from '../hooks/useAuth';
import { useLogout,useLogoutAll } from '../hooks/useLogout';
 
export function AuthenticatedHomePage() {
    const { user } = useAuth();

    const logout = useLogout();
    const logoutAll = useLogoutAll();

    const isBusy = logout.isPending || logoutAll.isPending;

    const error = logout.error ?? logoutAll.error;

    return (
        <PageBackground variant="lobby">
            <main
                className="
                    arena-content mx-auto
                    max-w-4xl px-4 py-12
                "
            >
                <Panel tone="glow">
                    <h1 className="text-3xl font-bold text-white">
                        Welcome to CloudBoard Arena
                    </h1>

                    <p className="mt-4 text-slate-300">
                        Logged in as{' '}
                        <strong>{user?.userName}</strong>
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                        Authentication is now connected.
                        The functional Lobby will be implemented
                        in the next frontend phases.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            to="/design-preview"
                            className="
                                inline-flex min-h-11 items-center
                                rounded-xl border border-cyan-400
                                px-5 font-medium text-white
                                hover:bg-cyan-400/10
                        "
                        >
                            View Design Preview
                        </Link>

                        <Button
                            variant="outline"
                            disabled={isBusy}
                            isLoading={logout.isPending}
                            onClick={() => logout.mutate()}
                        >
                            Log Out
                        </Button>

                        <Button
                            variant="danger"
                            disabled={isBusy}
                            isLoading={logoutAll.isPending}
                            onClick={() => logoutAll.mutate()}
                        >
                            Log Out All Sessions
                        </Button>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-4 text-sm text-red-300"
                        >
                            {toApiError(error).message}
                        </p>
                    )}
                </Panel>
            </main>
        </PageBackground>
    );
}
