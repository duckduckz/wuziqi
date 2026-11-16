
import { useState } from 'react';
import { Activity, Database, RefreshCw } from 'lucide-react';
import { Badge, Button, Panel } from '@/components/ui';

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

function getStatusText(status: HealthStatus): string {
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

function getStatusTone(status: HealthStatus): 'neutral' | 'success' | 'danger' {
    if (status === 'healthy') {
        return 'success';
    }

    if (status === 'unavailable') {
        return 'danger';
    }

    return 'neutral';
}

export function DevelopmentHealthCheck() {
    const [apiStatus, setApiStatus] =
        useState<HealthStatus>('not-checked');

    const [databaseStatus, setDatabaseStatus] =
        useState<HealthStatus>('not-checked');

    const isChecking = apiStatus === 'checking' || databaseStatus === 'checking';

    async function checkBackend(): Promise<void> {
        setApiStatus('checking');
        setDatabaseStatus('checking');

        const [apiHealthy, databaseHealthy] =
            await Promise.all([
                checkEndpoint('/health/live'),
                checkEndpoint('/health/ready'),
            ]);

        setApiStatus(apiHealthy ? 'healthy' : 'unavailable');
        setDatabaseStatus(databaseHealthy ? 'healthy' : 'unavailable');
  }

    return (
        <Panel title="Local Development Connection">
            <p className="mb-4 text-sm text-slate-400">
                These checks use your real local backend.
            </p>

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Activity size={18} className="text-arena-cyan" />
                        <span>ASP.NET Core API</span>
                    </div>

                    <Badge tone={getStatusTone(apiStatus)}>
                        {getStatusText(apiStatus)}
                    </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Database size={18} className="text-arena-cyan" />
                        <span>PostgreSQL</span>
                    </div>

                    <Badge tone={getStatusTone(databaseStatus)}>
                        {getStatusText(databaseStatus)}
                    </Badge>
                </div>

                <Button
                    fullWidth
                    variant="outline"
                    isLoading={isChecking}
                    leftIcon={<RefreshCw size={18} />}
                    onClick={() => void checkBackend()}
                >
                    Check Backend Connection
                </Button>
            </div>
    </Panel>
  );
}
