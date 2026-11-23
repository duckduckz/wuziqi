import { AuthLayout } from '../components/AuthLayout';
import { AuthCard } from '../components/AuthCard';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
    return (
        <AuthLayout>
            <AuthCard
                title="Welcome Back"
                subtitle=""
            >
                <LoginForm />
            </AuthCard>
        </AuthLayout>
    );
}

