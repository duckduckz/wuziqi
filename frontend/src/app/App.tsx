import { BrowserRouter } from 'react-router';
import { AuthBootstrap } from '@/features/auth/components/AuthBootstrap';
import { AppRouter } from './router';

export default function App() {
    return (
        <BrowserRouter>
            <AuthBootstrap />

            <AppRouter />
        </BrowserRouter>
    );
}
