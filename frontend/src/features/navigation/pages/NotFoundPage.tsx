import { Link } from 'react-router';
import { Panel } from '@/components/ui/Panel';

export function NotFoundPage() {
    return (
        <div className="mx-auto max-w-xl py-10">
            <Panel tone="strong">
                <div className="space-y-4 text-center">
                    <p className="text-5xl font-bold text-cyan-300">
                        404
                    </p>

                    <h2 className="text-2xl font-bold text-white">
                        Page not found
                    </h2>

                    <p className="text-slate-300">
                        This page doesn't exist in CloudBoard Arena
                    </p>

                    <Link
                        to="/leaderboard"
                        className="
                        inline-flex min-h-11 items-center
                        justify-center rounded-xl
                        bg-cyan-400 px-5 font-semibold
                        text-slate-950 hover:bg-cyan-300
                        "                    
                    >
                        Return to Leaderboard
                    </Link>
                </div>
            </Panel>
        </div>
    );
}
