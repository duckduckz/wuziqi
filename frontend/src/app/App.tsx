import { BrowserRouter } from 'react-router';
import { AuthBootstrap } from '@/features/auth/components/AuthBootstrap';
import { RealtimeCoordinator } from '@/features/realtime/components/RealtimeCoordinator';
import { AppRouter } from './router';

export default function App() {
    return (
        <BrowserRouter>
            <AuthBootstrap />
            <RealtimeCoordinator />
            <AppRouter />
        </BrowserRouter>
    );
}
