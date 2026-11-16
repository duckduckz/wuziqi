import { useState } from 'react';
import { Activity, Database, RefreshCw } from 'lucide-react';

type HealthStatus = 
    | 'not-checked'
    | 'checking'
    | 'healthy'
    | 'unavailable';

async function checkEndpoint(endpoint: string): Promise<boolean> {
    try {
        const response = await fetch(endpoint, {
            cache: 'no-store',
        });

        return response.ok;
    } catch {
        return false;
    }
}

function formatStatus(status: HealthStatus): string {
    switch (status) {
        case 'not-checked':
            return 'Not checked';
        
        case 'checking':
            return 'Checking...';
        
        case 'healthy':
            return 'Connected';
        
        case 'unavailable':
            return 'Unavailable';
    }
}

export default function App() {
    const [apiStatus, setApiStatus] = useState<HealthStatus>('not-checked');
    const [databaseStatus, setDatabaseStatus] = useState<HealthStatus>('not-checked');

    const isChecking = apiStatus === 'checking' || databaseStatus === 'checking';

    async function checkBackend(): Promise<void> {
        setApiStatus('checking');
        setDatabaseStatus('checking');

        const [apiHealthy, databaseHealthy] = 
            await Promise.all([
                checkEndpoint('/health/live'),
                checkEndpoint('/health/ready'),
            ]);
        
        setApiStatus( apiHealthy ? 'healthy' : 'unavailable');

        setDatabaseStatus( databaseHealthy ? 'healthy' : 'unavailable');
    }

    return (
        <main className="flex min-h-screen items-center justify-center px-6 py-12">
            <section className="w-full max-w-xl rounded-3xl border border-cyan-300/20 bg-slate-950/80 p-8 shadow-2xl backdrop-blur">
                <div className="mb-6 text-center">
                    <p className="mb-3 text-sm font-medium tracking-[0.25em] text-cyan-300 uppercase">
                        Online Gomoku Platform
                    </p>

                    <h1 className="text-4xl font-bold tracking-tight text-white">
                        CloudBoard Arena
                    </h1>

                    <p className="mt-4 text-sm leading-6 text-slate-400">
                        React + TypeScript + Vite + Tailwind CSS
                    </p>
                </div>

                <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h2 className="text-lg font-semibold text-white">
                        Development Environment
                    </h2>

                <div className="flex items-center justify-between gap-4">

                    <div className="flex items-center gap-3">
                        <Activity
                            size={20}
                            className="text-cyan-300"
                        />

                        <span className="text-slate-200">
                            ASP.NET Core API
                        </span>
                    </div>

                    <span className="text-sm text-slate-400">
                        {formatStatus(apiStatus)}
                    </span>

                </div>

                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Database
                            size={20}
                            className="text-cyan-300"
                        />

                        <span className="text-slate-200">
                            PostgreSQL
                        </span>
                    </div>

                    <span className="text-sm text-slate-400">
                        {formatStatus(databaseStatus)}
                    </span>
                </div>

                <button
                    type="button"
                    disabled={isChecking}
                    onClick={() => void checkBackend()}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:opacity-50"
                >
                    <RefreshCw size={18} />

                    {isChecking
                    ? 'Checking...'
                    : 'Check Backend Connection'}
                </button>
                </div>

                <p className="mt-6 text-center text-xs text-slate-500">
                    Phase 01 — Frontend ssetup complete
                </p>
            </section>
        </main>
    );
}