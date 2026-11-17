import { Button, Spinner } from '@/components/ui';
import { PageBackground } from '@/components/layout/PageBackground';
import { restoreAuthSession } from '../hooks/useAuth';

interface SessionStatusScreenProps {
    unavailable?: boolean;
}

export function SessionStatusScreen({unavailable = false}: SessionStatusScreenProps) {
    return (
        <PageBackground variant="auth">
            <main
                className="
                    arena-content flex min-h-screen
                    flex-col items-center justify-center
                    gap-5 px-5 text-center
                "
            >
                {unavailable ? (
                    <>
                        <h1 className="text-2xl font-bold">
                            Connection unavailable
                        </h1>

                        <p className="max-w-md text-slate-300">
                            We couldn't check your session.
                            Please check your connection and try again.
                        </p>

                        <Button onClick={() => {void restoreAuthSession()}}>
                            Try Again
                        </Button>
                    </>
                ) : (
                    <>
                        <Spinner size="lg" />

                        <p role="status" className="text-slate-300">
                            Checking your session...
                        </p>
                    </>
                )}
            </main>
        </PageBackground>
    );
}
