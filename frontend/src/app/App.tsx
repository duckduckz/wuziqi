import { BrowserRouter } from 'react-router';
import { AuthBootstrap } from '@/features/auth/components/AuthBootstrap';
import { RealtimeCoordinator } from '@/features/realtime/components/RealtimeCoordinator';
import { AppRouter } from './router';

import { Toaster } from 'sonner';

export default function App() {
    return (
        <BrowserRouter>
            <AuthBootstrap />

            <RealtimeCoordinator />

            <AppRouter />

            <Toaster
                position="top-right"
                theme="light"
                richColors={false}
                closeButton
                toastOptions={{
                    duration: 4000,
                    className: 'ink-toast',
                }}
            />
        </BrowserRouter>
    );
}